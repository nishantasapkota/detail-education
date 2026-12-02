import "server-only"

import { Types } from "mongoose"
import { z } from "zod"

import { UPLOAD } from "@/config/site"
import { AppError } from "@/lib/api/errors"
import { connectDB } from "@/lib/db/mongoose"
import { type MediaResourceType, uploadedImageSchema } from "@/lib/validations/upload"
import { assertOwnedImage, deleteImage } from "@/services/upload.service"

/**
 * Media library: one record per uploaded image or video stored in Cloudinary
 * (plus legacy GridFS images). CMS image/video fields store the record's URL.
 */

export type MediaItem = {
  id: string
  url: string
  publicId: string
  resourceType: MediaResourceType
  name: string
  alt: string
  size: number
  mimeType: string
  width: number | null
  height: number | null
  duration: number | null
  uploadedByName: string
  createdAt: string
}

export const addMediaSchema = uploadedImageSchema.extend({
  name: z.string().trim().min(1).max(200),
  size: z.number().int().min(0).max(UPLOAD.maxVideoBytes),
  mimeType: z.string().max(60),
  alt: z.string().trim().max(160).default(""),
})
export type AddMediaInput = z.input<typeof addMediaSchema>

async function col() {
  return (await connectDB()).connection.collection("media")
}

function inferResourceType(d: Record<string, unknown>): MediaResourceType {
  if (d.resourceType === "video") return "video"
  if (typeof d.mimeType === "string" && d.mimeType.startsWith("video/")) return "video"
  if (typeof d.url === "string" && d.url.includes("/video/upload/")) return "video"
  return "image"
}

function toItem(d: Record<string, unknown>): MediaItem {
  return {
    id: String(d._id),
    url: String(d.url),
    publicId: String(d.publicId),
    resourceType: inferResourceType(d),
    name: String(d.name ?? ""),
    alt: String(d.alt ?? ""),
    size: Number(d.size ?? 0),
    mimeType: String(d.mimeType ?? ""),
    width: (d.width as number | null) ?? null,
    height: (d.height as number | null) ?? null,
    duration: typeof d.duration === "number" ? d.duration : null,
    uploadedByName: String(d.uploadedByName ?? ""),
    createdAt: new Date(d.createdAt as Date).toISOString(),
  }
}

export async function listMedia(
  query: {
    q?: string
    type?: "all" | "image" | "video"
    page?: number
    limit?: number
  } = {}
) {
  const limit = Math.min(query.limit ?? 30, 100)
  const page = Math.max(query.page ?? 1, 1)
  const q = query.q?.trim().slice(0, 100)
  const re = q ? new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") : null

  const conditions: Record<string, unknown>[] = []
  if (re) conditions.push({ $or: [{ name: re }, { alt: re }] })
  if (query.type === "video") {
    conditions.push({
      $or: [{ resourceType: "video" }, { mimeType: /^video\//i }],
    })
  } else if (query.type === "image") {
    conditions.push({
      $and: [{ resourceType: { $ne: "video" } }, { mimeType: { $not: /^video\//i } }],
    })
  }
  const filter = conditions.length > 1 ? { $and: conditions } : (conditions[0] ?? {})

  const c = await col()
  const [docs, total] = await Promise.all([
    c
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    c.countDocuments(filter),
  ])
  return {
    items: docs.map(toItem),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  }
}

export async function addMedia(input: AddMediaInput, user: { id: string; name: string }) {
  const data = addMediaSchema.parse(input)
  // The uploader must own the file they register (checked against storage).
  await assertOwnedImage(user.id, {
    publicId: data.publicId,
    url: data.url,
    resourceType: data.resourceType,
  })
  const doc = {
    ...data,
    width: data.width ?? null,
    height: data.height ?? null,
    duration: data.duration ?? null,
    uploadedBy: user.id,
    uploadedByName: user.name,
    createdAt: new Date(),
  }
  const { insertedId } = await (await col()).insertOne(doc)
  return toItem({ _id: insertedId, ...doc })
}

export async function updateMediaAlt(id: string, alt: string) {
  if (!Types.ObjectId.isValid(id)) throw AppError.notFound("Media item")
  const value = z.string().trim().max(160).parse(alt)
  const res = await (
    await col()
  ).updateOne({ _id: new Types.ObjectId(id) }, { $set: { alt: value } })
  if (!res.matchedCount) throw AppError.notFound("Media item")
}

export async function deleteMedia(id: string) {
  if (!Types.ObjectId.isValid(id)) throw AppError.notFound("Media item")
  const doc = await (await col()).findOneAndDelete({ _id: new Types.ObjectId(id) })
  if (!doc) throw AppError.notFound("Media item")
  const item = toItem(doc)
  await deleteImage(item.publicId, item.resourceType)
  return item
}
