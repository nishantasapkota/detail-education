"use server"

import { updateTag } from "next/cache"

import { runAction } from "@/lib/api/action"
import { requireUser } from "@/lib/auth/session"
import { logActivity } from "@/services/activity.service"
import {
  addMedia,
  deleteMedia,
  listMedia,
  updateMediaAlt,
  type AddMediaInput,
} from "@/services/media.service"

export async function listMediaAction(query: {
  q?: string
  type?: "all" | "image" | "video"
  page?: number
}) {
  return runAction(async () => {
    await requireUser("media.manage")
    return listMedia({ ...query, limit: 24 })
  })
}

export async function addMediaAction(input: AddMediaInput) {
  return runAction(async () => {
    const user = await requireUser("media.manage")
    const item = await addMedia(input, user)
    if (item.resourceType === "video") updateTag("video-stories")
    await logActivity(user, {
      action: "uploaded",
      resource: item.resourceType === "video" ? "Video" : "Image",
      title: item.name,
      href: "/admin/media",
    })
    return item
  })
}

export async function updateMediaAltAction(id: string, alt: string) {
  return runAction(async () => {
    await requireUser("media.manage")
    await updateMediaAlt(id, alt)
    updateTag("video-stories")
  })
}

export async function deleteMediaAction(id: string) {
  return runAction(async () => {
    const user = await requireUser("media.manage")
    const item = await deleteMedia(id)
    if (item.resourceType === "video") updateTag("video-stories")
    await logActivity(user, {
      action: "deleted",
      resource: item.resourceType === "video" ? "Video" : "Image",
      title: item.name,
    })
  })
}
