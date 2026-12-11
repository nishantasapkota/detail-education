"use server"

import { runAction } from "@/lib/api/action"
import { requireUser } from "@/lib/auth/session"
import {
  removePushSubscription,
  savePushSubscription,
  sendPush,
} from "@/services/push.service"
import { logActivity } from "@/services/activity.service"
import { changeOwnPassword, updateOwnAccount } from "@/services/staff.service"

export async function updateAccountAction(input: unknown) {
  return runAction(async () => {
    const user = await requireUser()
    const result = await updateOwnAccount(user.id, input)
    if (result.passwordChanged) {
      await logActivity(user, {
        action: "updated password for",
        resource: "Account",
        title: user.name,
      })
    }
    return result
  })
}

export async function changeOwnPasswordAction(input: unknown) {
  return runAction(async () => {
    const user = await requireUser()
    const result = await changeOwnPassword(user.id, input)
    await logActivity(user, {
      action: "reset password for",
      resource: "Account",
      title: user.name,
    })
    return result
  })
}

export async function enablePushAction(subscription: unknown) {
  return runAction(async () => {
    const user = await requireUser("leads.manage")
    await savePushSubscription(user.id, subscription)
  })
}

export async function disablePushAction(endpoint: string) {
  return runAction(async () => {
    const user = await requireUser()
    await removePushSubscription(user.id, endpoint)
  })
}

export async function testPushAction() {
  return runAction(async () => {
    const user = await requireUser("leads.manage")
    return sendPush([user.id], {
      title: "Test notification",
      body: "New leads will appear like this.",
      url: "/admin/leads",
    })
  })
}
