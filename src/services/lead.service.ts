import "server-only"

import { Types } from "mongoose"
import { after } from "next/server"

import { AppError } from "@/lib/api/errors"
import type { SessionUser } from "@/lib/auth/session"
import { connectDB } from "@/lib/db/mongoose"
import {
  ELIGIBILITY_INTAKES,
  LEAD_STATUSES,
  eligibilityLeadSchema,
  contactMessageSchema,
  GENERAL_INQUIRY_STUDY_LEVEL,
  leadNoteSchema,
  leadSchema,
  leadUpdateSchema,
  staffLeadSchema,
  type EligibilityAnswers,
  type ContactMessageInput,
  type LeadInput,
  type LeadStatus,
} from "@/lib/validations/lead"
import { ELIGIBILITY_QUESTIONS, matchEligibility } from "@/lib/eligibility-quiz"
import { Lead } from "@/models/Lead"
import { getQuizCountries } from "@/services/content.service"
import { notifyNewLead } from "@/services/push.service"
import { maybeAlertLowStorage } from "@/services/storage.service"
import { User } from "@/models/User"

export const CLOSED_LEAD_STATUSES = ["lost", "enrolled"] as const
export const CLOSED_LEAD_RETENTION_DAYS = 7
const RETENTION_MS = CLOSED_LEAD_RETENTION_DAYS * 24 * 60 * 60 * 1000
const PURGE_THROTTLE_MS = 10 * 60 * 1000

let lastPurgeAt = 0
let indexesEnsured = false

export function isClosedLeadStatus(status: string): boolean {
  return (CLOSED_LEAD_STATUSES as readonly string[]).includes(status)
}

export type LeadNote = {
  id: string
  body: string
  authorName: string
  kind: "note" | "event"
  createdAt: string
}

export type LeadRow = {
  id: string
  fullName: string
  phone: string
  email: string | null
  country: string
  studyLevel: string
  source: string
  intake: string
  campaign: string
  enquiryType: string
  status: LeadStatus
  assignedTo: string | null
  assignedName: string | null
  createdAt: string
  lastActivityAt: string
  autoDeleteAt: string | null
}

export type LeadDetail = LeadRow & { notes: LeadNote[] }

export type LeadExportRow = LeadRow & { notesSummary: string }

type RawLead = Record<string, unknown> & { _id: Types.ObjectId }

function toRow(d: RawLead): LeadRow {
  return {
    id: d._id.toString(),
    fullName: String(d.fullName),
    phone: String(d.phone ?? ""),
    email: (d.email as string | null) ?? null,
    country: String(d.country),
    studyLevel: String(d.studyLevel),
    source: String(d.source ?? "website"),
    intake: String(d.intake ?? ""),
    campaign: String(d.campaign ?? ""),
    enquiryType: String(d.enquiryType ?? ""),
    status: (LEAD_STATUSES as readonly string[]).includes(String(d.status))
      ? (d.status as LeadStatus)
      : "new",
    assignedTo: (d.assignedTo as string | null) ?? null,
    assignedName: (d.assignedName as string | null) ?? null,
    createdAt: new Date(d.createdAt as Date).toISOString(),
    lastActivityAt: new Date(
      (d.lastActivityAt ?? d.updatedAt ?? d.createdAt) as Date
    ).toISOString(),
    autoDeleteAt: d.autoDeleteAt ? new Date(d.autoDeleteAt as Date).toISOString() : null,
  }
}

/**
 * Deletes lost or converted ("enrolled") leads older than 7 days and backfills
 * `autoDeleteAt` on any legacy closed leads so MongoDB's native TTL index handles
 * them automatically going forward. Throttled to once every 10 minutes unless forced.
 */
export async function purgeExpiredClosedLeads(
  force = false
): Promise<{ deleted: number; backfilled: number }> {
  const nowMs = Date.now()
  if (!force && nowMs - lastPurgeAt < PURGE_THROTTLE_MS) {
    return { deleted: 0, backfilled: 0 }
  }
  lastPurgeAt = nowMs

  await connectDB()

  if (!indexesEnsured) {
    indexesEnsured = true
    await Lead.createIndexes().catch((err) => {
      indexesEnsured = false
      console.error("[leads] ensure indexes failed", err)
    })
  }

  const now = new Date(nowMs)
  const cutoff = new Date(nowMs - RETENTION_MS)

  const deleteRes = await Lead.deleteMany({
    status: { $in: [...CLOSED_LEAD_STATUSES] },
    $or: [
      { autoDeleteAt: { $lte: now } },
      {
        $and: [
          { $or: [{ autoDeleteAt: null }, { autoDeleteAt: { $exists: false } }] },
          {
            $or: [
              { lastActivityAt: { $lte: cutoff } },
              {
                lastActivityAt: { $exists: false },
                updatedAt: { $lte: cutoff },
              },
            ],
          },
        ],
      },
    ],
  })

  // Backfill autoDeleteAt for any existing lost/enrolled lead still within its 7-day window.
  const legacyClosed = await Lead.find({
    status: { $in: [...CLOSED_LEAD_STATUSES] },
    $or: [{ autoDeleteAt: null }, { autoDeleteAt: { $exists: false } }],
  })
    .select("_id lastActivityAt updatedAt createdAt")
    .lean<
      Array<{
        _id: Types.ObjectId
        lastActivityAt?: Date
        updatedAt?: Date
        createdAt?: Date
      }>
    >()

  let backfilled = 0
  if (legacyClosed.length > 0) {
    const ops = legacyClosed.map((doc) => {
      const closedAt = doc.lastActivityAt ?? doc.updatedAt ?? doc.createdAt ?? now
      return {
        updateOne: {
          filter: { _id: doc._id },
          update: { $set: { autoDeleteAt: new Date(closedAt.getTime() + RETENTION_MS) } },
        },
      }
    })
    const bulkRes = await Lead.bulkWrite(ops, { ordered: false })
    backfilled = bulkRes.modifiedCount
  }

  return { deleted: deleteRes.deletedCount ?? 0, backfilled }
}

function parseId(id: string) {
  if (!Types.ObjectId.isValid(id)) throw AppError.notFound("Lead")
  return new Types.ObjectId(id)
}

/** Sends the staff notification once the visitor has their response. */
function announce(lead: {
  _id: Types.ObjectId
  fullName: string
  country: string
  enquiryType?: string
}) {
  after(async () => {
    await Promise.allSettled([
      notifyNewLead({
        id: lead._id.toString(),
        fullName: lead.fullName,
        country: lead.country,
        enquiryType: lead.enquiryType,
      }),
      purgeExpiredClosedLeads(),
      maybeAlertLowStorage(),
    ])
  })
}

/** Public consultation form. */
export async function createLead(
  input: LeadInput,
  campaign = ""
): Promise<{ id: string }> {
  const data = leadSchema.parse(input)
  await connectDB()
  const lead = await Lead.create({
    ...data,
    phone: `+977${data.phone}`,
    source: "website",
    campaign,
  })
  announce(lead)
  return { id: lead._id.toString() }
}

/** Public contact form. The message is saved in the lead timeline for the team. */
export async function createContactLead(
  input: ContactMessageInput,
  campaign = ""
): Promise<{ id: string }> {
  const data = contactMessageSchema.parse(input)
  await connectDB()
  const lead = await Lead.create({
    fullName: data.fullName,
    email: data.email,
    phone: data.phone,
    country: "Not sure yet",
    studyLevel: GENERAL_INQUIRY_STUDY_LEVEL,
    source: "contact",
    campaign,
    enquiryType: data.enquiryType,
    notes: [
      {
        body:
          "Contact form message\nEnquiry type: " +
          data.enquiryType +
          "\nSubject: " +
          data.subject + "\n\n" + data.message,
        authorId: "contact-form",
        authorName: "Website contact form",
        kind: "event",
      },
    ],
  })
  announce(lead)
  return { id: lead._id.toString() }
}

/** Creates a CRM lead and saves the quiz profile in its timeline for counselors. */
export async function createEligibilityLead(input: unknown, campaign = "") {
  const data = eligibilityLeadSchema.parse(input)
  const match = matchEligibility(data.answers, await getQuizCountries())
  const studyLevels: Record<EligibilityAnswers["studyLevel"], LeadInput["studyLevel"]> = {
    bachelor: "Undergraduate (Bachelor's)",
    masters: "Postgraduate (Master's)",
    pathway: "Diploma / Pathway",
  }
  const answerSummary = ELIGIBILITY_QUESTIONS.map((question) => {
    const value = data.answers[question.id]
    const answer =
      question.options.find((option) => option.value === value)?.label ?? value
    return question.prompt + " " + answer
  }).join("\n")
  const intake = (ELIGIBILITY_INTAKES as readonly string[]).includes(data.intake)
    ? data.intake
    : ELIGIBILITY_INTAKES[0]

  const source = data.source ?? "website"
  const hookLines =
    data.hookQuestion && data.hookAnswer
      ? ["Hook question: " + data.hookQuestion, "Hook answer: " + data.hookAnswer, ""]
      : []

  await connectDB()
  const lead = await Lead.create({
    fullName: data.fullName,
    phone: "+977" + data.phone,
    country: match.topCountry,
    studyLevel: studyLevels[data.answers.studyLevel],
    source,
    intake,
    campaign,
    notes: [
      {
        body: [
          source === "website"
            ? "Eligibility quiz submitted (popup)"
            : `Eligibility quiz submitted (${source})`,
          "Top match: " + match.topCountry,
          "Backup: " + match.backupCountry,
          "Intake: " + intake,
          "Scholarship: " + match.scholarshipEstimate,
          "",
          ...hookLines,
          answerSummary,
        ].join("\n"),
        authorId: "eligibility-quiz",
        authorName: "Eligibility quiz",
        kind: "event",
      },
    ],
  })

  announce(lead)
  return match
}

/** Lead entered by staff (walk-in, phone…). */
export async function createStaffLead(input: unknown, actor: SessionUser) {
  const data = staffLeadSchema.parse(input)
  await connectDB()
  const lead = await Lead.create({
    ...data,
    phone: `+977${data.phone}`,
    notes: [
      {
        body: `Added by ${actor.name} (${data.source})`,
        authorId: actor.id,
        authorName: actor.name,
        kind: "event",
      },
    ],
  })
  return { id: lead._id.toString(), fullName: lead.fullName }
}

export type LeadQuery = {
  q?: string
  status?: string
  mine?: boolean
  page?: number
  userId?: string
}

function buildLeadFilter(query: Pick<LeadQuery, "q" | "status" | "mine" | "userId">) {
  const filter: Record<string, unknown> = {}
  if (query.status === "closed") {
    filter.status = { $in: [...CLOSED_LEAD_STATUSES] }
  } else if (query.status && (LEAD_STATUSES as readonly string[]).includes(query.status)) {
    filter.status = query.status
  }
  if (query.mine && query.userId) filter.assignedTo = query.userId
  const q = query.q?.trim().slice(0, 80)
  if (q) {
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    filter.$or = [{ fullName: re }, { phone: re }, { email: re }]
  }
  return filter
}

export async function listLeads(query: LeadQuery) {
  await connectDB()
  await purgeExpiredClosedLeads().catch((err) =>
    console.error("[leads] scheduled cleanup failed", err)
  )
  const limit = 25
  const page = Math.max(query.page ?? 1, 1)
  const filter = buildLeadFilter(query)

  const base = { ...filter }
  delete base.status
  const [docs, total, counts] = await Promise.all([
    Lead.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-notes")
      .lean<RawLead[]>(),
    Lead.countDocuments(filter),
    Lead.aggregate<{ _id: string; n: number }>([
      { $match: base },
      { $group: { _id: "$status", n: { $sum: 1 } } },
    ]),
  ])
  const byStatus = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<
    LeadStatus,
    number
  >
  for (const c of counts) if (c._id in byStatus) byStatus[c._id as LeadStatus] = c.n

  return {
    items: docs.map(toRow),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    byStatus,
    all: Object.values(byStatus).reduce((a, b) => a + b, 0),
  }
}

/** Returns matching leads (including a compact notes summary) for Excel export. */
export async function exportLeadsForExcel(
  query: Pick<LeadQuery, "q" | "status" | "mine" | "userId">
): Promise<LeadExportRow[]> {
  await connectDB()
  await purgeExpiredClosedLeads().catch((err) =>
    console.error("[leads] cleanup before export failed", err)
  )
  const filter = buildLeadFilter(query)
  const docs = await Lead.find(filter).sort({ createdAt: -1 }).lean<RawLead[]>()
  return docs.map((d) => {
    const rawNotes = (d.notes as Array<Record<string, unknown>> | undefined) ?? []
    const notesSummary = rawNotes
      .filter((n) => n.kind !== "event")
      .slice(-5)
      .map((n) => `${String(n.authorName ?? "Staff")}: ${String(n.body ?? "").trim()}`)
      .join("\n")
    return {
      ...toRow(d),
      notesSummary,
    }
  })
}

export async function getLead(id: string): Promise<LeadDetail> {
  await connectDB()
  const d = await Lead.findById(parseId(id)).lean<RawLead>()
  if (!d) throw AppError.notFound("Lead")
  const notes = ((d.notes as Record<string, unknown>[]) ?? [])
    .map((n) => ({
      id: String(n._id),
      body: String(n.body),
      authorName: String(n.authorName),
      kind: (n.kind === "event" ? "event" : "note") as "note" | "event",
      createdAt: new Date(n.createdAt as Date).toISOString(),
    }))
    .reverse()
  return { ...toRow(d), notes }
}

/** Status / assignment change. Each change is recorded on the timeline. */
export async function updateLead(id: string, input: unknown, actor: SessionUser) {
  const data = leadUpdateSchema.parse(input)
  await connectDB()
  const lead = await Lead.findById(parseId(id))
  if (!lead) throw AppError.notFound("Lead")

  const events: string[] = []
  if (data.status && data.status !== lead.status) {
    events.push(`Status: ${lead.status} → ${data.status}`)
    lead.status = data.status
    if (isClosedLeadStatus(data.status)) {
      lead.autoDeleteAt = new Date(Date.now() + RETENTION_MS)
      events.push(
        `Scheduled for auto-deletion in ${CLOSED_LEAD_RETENTION_DAYS} days (${data.status})`
      )
    } else if (lead.autoDeleteAt) {
      lead.autoDeleteAt = null
      events.push("Auto-deletion cancelled (reopened)")
    }
  }
  if (data.assignedTo !== undefined && data.assignedTo !== lead.assignedTo) {
    if (data.assignedTo) {
      const staff = await User.findOne({
        _id: data.assignedTo,
        active: { $ne: false },
      }).select("name")
      if (!staff) throw AppError.badRequest("That staff member doesn't exist")
      lead.assignedTo = data.assignedTo
      lead.assignedName = staff.name
      events.push(`Assigned to ${staff.name}`)
    } else {
      lead.assignedTo = null
      lead.assignedName = null
      events.push("Unassigned")
    }
  }
  if (events.length === 0) return { fullName: lead.fullName, changes: [] }

  for (const body of events)
    lead.notes.push({ body, authorId: actor.id, authorName: actor.name, kind: "event" })
  lead.lastActivityAt = new Date()
  await lead.save()
  return { fullName: lead.fullName, changes: events }
}

export async function addLeadNote(id: string, input: unknown, actor: SessionUser) {
  const { body } = leadNoteSchema.parse(input)
  await connectDB()
  const res = await Lead.updateOne(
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
      $set: { lastActivityAt: new Date(), ...(await firstContact(id)) },
    }
  )
  if (!res.matchedCount) throw AppError.notFound("Lead")
}

/** The first note on a brand-new lead moves it to "contacted". */
async function firstContact(id: string) {
  const lead = await Lead.findById(id).select("status").lean<{ status: string }>()
  return lead?.status === "new" ? { status: "contacted" } : {}
}

export async function deleteLead(id: string) {
  await connectDB()
  const doc = await Lead.findByIdAndDelete(parseId(id))
    .select("fullName")
    .lean<{ fullName: string }>()
  if (!doc) throw AppError.notFound("Lead")
  return doc
}

export async function countNewLeads(): Promise<number> {
  await connectDB()
  return Lead.countDocuments({ status: "new" })
}

export async function leadStats() {
  await connectDB()
  await purgeExpiredClosedLeads().catch((err) =>
    console.error("[leads] scheduled cleanup failed", err)
  )
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const [newThisWeek, open, byStatus, recent] = await Promise.all([
    Lead.countDocuments({ createdAt: { $gte: weekAgo } }),
    Lead.countDocuments({
      status: { $in: ["new", "contacted", "counselling", "applied"] },
    }),
    Lead.aggregate<{ _id: string; n: number }>([
      { $group: { _id: "$status", n: { $sum: 1 } } },
    ]),
    Lead.find({}).sort({ createdAt: -1 }).limit(6).select("-notes").lean<RawLead[]>(),
  ])
  return {
    newThisWeek,
    open,
    unassignedNew: await Lead.countDocuments({ status: "new", assignedTo: null }),
    byStatus: LEAD_STATUSES.map((s) => ({
      status: s,
      count: byStatus.find((b) => b._id === s)?.n ?? 0,
    })),
    recent: recent.map(toRow),
  }
}
