"use server"

import { runAction } from "@/lib/api/action"
import { requireUser } from "@/lib/auth/session"
import { logActivity } from "@/services/activity.service"
import {
  addApplicationNote,
  deleteApplication,
  updateApplication,
} from "@/services/application.service"

export async function updateApplicationAction(
  id: string,
  input: { status?: string; assignedTo?: string | null }
) {
  return runAction(async () => {
    const user = await requireUser("applications.manage")
    const res = await updateApplication(id, input, user)
    if (res.changes.length) {
      await logActivity(user, {
        action: res.changes.join(", ").toLowerCase().startsWith("status")
          ? "updated status of"
          : "reassigned",
        resource: "Online Application",
        title: res.fullName,
        href: `/admin/online-applications/${id}`,
      })
    }
  })
}

export async function addApplicationNoteAction(id: string, body: string) {
  return runAction(async () => {
    const user = await requireUser("applications.manage")
    await addApplicationNote(id, { body }, user)
  })
}

export async function deleteApplicationAction(id: string) {
  return runAction(async () => {
    const user = await requireUser("applications.manage")
    const app = await deleteApplication(id)
    await logActivity(user, {
      action: "deleted",
      resource: "Online Application",
      title: app.fullName,
    })
  })
}
