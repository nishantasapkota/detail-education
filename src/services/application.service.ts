import "server-only"

import { Types } from "mongoose"

import { AppError } from "@/lib/api/errors"
import type { SessionUser } from "@/lib/auth/session"
import { connectDB } from "@/lib/db/mongoose"
import {
  APPLICATION_STATUSES,
  applicationNoteSchema,
  applicationUpdateSchema,
  onlineApplicationSchema,
  type ApplicationDocument,
  type ApplicationStatus,
} from "@/lib/validations/application"
import { OnlineApplication } from "@/models/OnlineApplication"
import { User } from "@/models/User"
import { assertApplicationDocument, deleteImage } from "@/services/upload.service"

export type ApplicationNote = {
  id: string
  body: string
  authorName: string
  kind: "note" | "event"
  createdAt: string
}

export type ApplicationRow = {
  id: string
  fullName: string
  contact: string
  email: string
  address: string
  lastAcademicQualification: string
  academicScores: string
  englishTest: string
  englishScores: string
  passedYear: string
  yearIntake: string
  interestedCountry: string
  university: string
  intake: string
  interestedCourse: string
  documentCount: number
  status: ApplicationStatus
  assignedTo: string | null
  assignedName: string | null
  createdAt: string
  lastActivityAt: string
}

export type ApplicationDetail = ApplicationRow & {
  documents: ApplicationDocument[]
  notes: ApplicationNote[]
}

type RawApplication = Record<string, unknown> & { _id: Types.ObjectId }

function toRow(d: RawApplication): ApplicationRow {
  const docs = Array.isArray(d.documents) ? d.documents : []
  return {
    id: d._id.toString(),
    fullName: String(d.fullName ?? ""),
    contact: String(d.contact ?? ""),
    email: String(d.email ?? ""),
    address: String(d.address ?? ""),
    lastAcademicQualification: String(d.lastAcademicQualification ?? ""),
    academicScores: String(d.academicScores ?? ""),
    englishTest: String(d.englishTest ?? ""),
    englishScores: String(d.englishScores ?? ""),
    passedYear: String(d.passedYear ?? ""),
    yearIntake: String(d.yearIntake ?? ""),
    interestedCountry: String(d.interestedCountry ?? ""),
    university: String(d.university ?? ""),
    intake: String(d.intake ?? ""),
    interestedCourse: String(d.interestedCourse ?? ""),
    documentCount: docs.length,
    status: (APPLICATION_STATUSES as readonly string[]).includes(String(d.status))
      ? (d.status as ApplicationStatus)
      : "new",
    assignedTo: (d.assignedTo as string | null) ?? null,
    assignedName: (d.assignedName as string | null) ?? null,
    createdAt: new Date(d.createdAt as Date).toISOString(),
    lastActivityAt: new Date(
      (d.lastActivityAt ?? d.updatedAt ?? d.createdAt) as Date
    ).toISOString(),
  }
}

function parseId(id: string) {
  if (!Types.ObjectId.isValid(id)) throw AppError.notFound("Online application")
  return new Types.ObjectId(id)
}

/** Public online application submission. Documents are already uploaded to Cloudinary. */
export async function createOnlineApplication(
  input: unknown,
  campaign = ""
): Promise<{ id: string }> {
  const data = onlineApplicationSchema.parse(input)

  for (const doc of data.documents) {
    assertApplicationDocument(doc)
  }

  // Deduplicate by slot (keep last uploaded per slot).
  const bySlot = new Map<string, ApplicationDocument>()
  for (const doc of data.documents) {
    bySlot.set(doc.slot, doc)
  }
  const documents = Array.from(bySlot.values())

  await connectDB()
  const created = await OnlineApplication.create({
    fullName: data.fullName,
    contact: data.contact,
    email: data.email,
    address: data.address,
    lastAcademicQualification: data.lastAcademicQualification,
    academicScores: data.academicScores,
    englishTest: data.englishTest,
    englishScores: data.englishScores,
    passedYear: data.passedYear,
    yearIntake: data.yearIntake,
    interestedCountry: data.interestedCountry,
    university: data.university,
    intake: data.intake,
    interestedCourse: data.interestedCourse,
    documents,
    campaign,
    notes: [
      {
        body: `Online application submitted with ${documents.length} document${documents.length === 1 ? "" : "s"} uploaded to Cloudinary.${campaign ? ` Campaign: ${campaign}.` : ""}`,
        authorId: "online-application",
        authorName: "Online application",
        kind: "event",
      },
    ],
  })

  return { id: created._id.toString() }
}

export type ApplicationQuery = {
  q?: string
  status?: string
  mine?: boolean
  page?: number
  userId?: string
}

export async function listApplications(query: ApplicationQuery) {
  await connectDB()
  const limit = 25
  const page = Math.max(query.page ?? 1, 1)
  const filter: Record<string, unknown> = {}

  if (query.status && (APPLICATION_STATUSES as readonly string[]).includes(query.status)) {
    filter.status = query.status
  }
  if (query.mine && query.userId) {
    filter.assignedTo = query.userId
  }

  const q = query.q?.trim().slice(0, 80)
  if (q) {
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    filter.$or = [
      { fullName: re },
      { contact: re },
      { email: re },
      { interestedCountry: re },
      { university: re },
      { interestedCourse: re },
    ]
  }

  const base = { ...filter }
  delete base.status

  const [docs, total, counts] = await Promise.all([
    OnlineApplication.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-notes")
      .lean<RawApplication[]>(),
    OnlineApplication.countDocuments(filter),
    OnlineApplication.aggregate<{ _id: string; n: number }>([
      { $match: base },
      { $group: { _id: "$status", n: { $sum: 1 } } },
    ]),
  ])

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0])) as Record<
    ApplicationStatus,
    number
  >
  for (const c of counts) {
    if (c._id in byStatus) byStatus[c._id as ApplicationStatus] = c.n
  }

  return {
    items: docs.map(toRow),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    byStatus,
    all: Object.values(byStatus).reduce((a, b) => a + b, 0),
  }
}

export async function getApplication(id: string): Promise<ApplicationDetail> {
  await connectDB()
  const d = await OnlineApplication.findById(parseId(id)).lean<RawApplication>()
  if (!d) throw AppError.notFound("Online application")

  const documents = ((d.documents as Record<string, unknown>[]) ?? []).map((doc) => ({
    slot: String(doc.slot) as ApplicationDocument["slot"],
    label: String(doc.label ?? ""),
    url: String(doc.url ?? ""),
    publicId: String(doc.publicId ?? ""),
    resourceType: (doc.resourceType === "image" ? "image" : "raw") as "raw" | "image",
    deliveryType: (doc.deliveryType === "authenticated"
      ? "authenticated"
      : "upload") as "upload" | "authenticated",
    originalName: String(doc.originalName ?? ""),
    format: String(doc.format ?? ""),
    bytes: Number(doc.bytes ?? 0),
  }))

  const notes = ((d.notes as Record<string, unknown>[]) ?? [])
    .map((n) => ({
      id: String(n._id),
      body: String(n.body),
      authorName: String(n.authorName),
      kind: (n.kind === "event" ? "event" : "note") as "note" | "event",
      createdAt: new Date(n.createdAt as Date).toISOString(),
    }))
    .reverse()

  return { ...toRow(d), documents, notes }
}

export async function updateApplication(
  id: string,
  input: unknown,
  actor: SessionUser
) {
  const data = applicationUpdateSchema.parse(input)
  await connectDB()
  const app = await OnlineApplication.findById(parseId(id))
  if (!app) throw AppError.notFound("Online application")

  const events: string[] = []
  if (data.status && data.status !== app.status) {
    events.push(`Status: ${app.status} → ${data.status}`)
    app.status = data.status
  }
  if (data.assignedTo !== undefined && data.assignedTo !== app.assignedTo) {
    if (data.assignedTo) {
      const staff = await User.findOne({
        _id: data.assignedTo,
        active: { $ne: false },
      }).select("name")
      if (!staff) throw AppError.badRequest("That staff member doesn't exist")
      app.assignedTo = data.assignedTo
      app.assignedName = staff.name
      events.push(`Assigned to ${staff.name}`)
    } else {
      app.assignedTo = null
      app.assignedName = null
      events.push("Unassigned")
    }
  }
  if (events.length === 0) return { fullName: app.fullName, changes: [] }

  for (const body of events) {
    app.notes.push({ body, authorId: actor.id, authorName: actor.name, kind: "event" })
  }
  app.lastActivityAt = new Date()
  await app.save()
  return { fullName: app.fullName, changes: events }
}

export async function addApplicationNote(
  id: string,
  input: unknown,
  actor: SessionUser
) {
  const { body } = applicationNoteSchema.parse(input)
  await connectDB()
  const app = await OnlineApplication.findById(parseId(id)).select("status").lean<{ status: string }>()
  if (!app) throw AppError.notFound("Online application")

  await OnlineApplication.updateOne(
    { _id: parseId(id) },
    {
      $push: {
        notes: {
          body,
          authorId: actor.id,
          authorName: actor.name,
          kind: "note",
          createdAt: new Date(),
        },
      },
      $set: {
        lastActivityAt: new Date(),
        ...(app.status === "new" ? { status: "reviewing" } : {}),
      },
    }
  )
}

export async function deleteApplication(id: string) {
  await connectDB()
  const doc = await OnlineApplication.findByIdAndDelete(parseId(id))
    .select("fullName documents")
    .lean<{
      fullName: string
      documents?: {
        publicId: string
        resourceType?: "raw" | "image"
        deliveryType?: "upload" | "authenticated"
      }[]
    }>()
  if (!doc) throw AppError.notFound("Online application")

  // Best-effort cleanup of uploaded files in Cloudinary.
  for (const file of doc.documents ?? []) {
    await deleteImage(
      file.publicId,
      file.resourceType === "image" ? "image" : "raw",
      file.deliveryType === "authenticated" ? "authenticated" : "upload"
    )
  }
  return { fullName: doc.fullName }
}

export async function countNewApplications(): Promise<number> {
  await connectDB()
  return OnlineApplication.countDocuments({ status: "new" })
}
