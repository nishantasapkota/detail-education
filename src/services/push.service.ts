import "server-only"

import { sendNotification } from "web-push"

import { can, type Role } from "@/lib/auth/roles"
import { connectDB } from "@/lib/db/mongoose"
import { pushSubscriptionInputSchema } from "@/lib/validations/push"
import { PushSubscription } from "@/models/PushSubscription"
import { User } from "@/models/User"

type Payload = { title: string; body: string; url: string }

/** Null until both keys are set, which switches notifications off. */
export function pushKeys() {
  const publicKey = process.env.VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) return null
  const subject = process.env.VAPID_SUBJECT || "mailto:info@detaileducation.edu.np"
  return { subject, publicKey, privateKey }
}

export async function savePushSubscription(userId: string, input: unknown) {
  const data = pushSubscriptionInputSchema.parse(input)
  await connectDB()
  // A shared computer belongs to whoever turned notifications on last.
  await PushSubscription.updateOne(
    { endpoint: data.endpoint },
    { $set: { ...data, userId } },
    { upsert: true }
  )
}

export async function removePushSubscription(userId: string, endpoint: string) {
  await connectDB()
  await PushSubscription.deleteOne({ userId, endpoint: String(endpoint) })
}

/** Sends to the given staff's browsers and forgets subscriptions that have expired. */
export async function sendPush(userIds: string[], payload: Payload) {
  const vapidDetails = pushKeys()
  if (!vapidDetails || userIds.length === 0) return 0
  await connectDB()
  const subscriptions = await PushSubscription.find({ userId: { $in: userIds } }).lean()

  const results = await Promise.all(
    subscriptions.map(async ({ endpoint, keys }) => {
      try {
        await sendNotification(
          { endpoint, keys: { p256dh: keys!.p256dh, auth: keys!.auth } },
          JSON.stringify(payload),
          { vapidDetails, TTL: 60 * 60 * 24, timeout: 5000 }
        )
        return true
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode
        if (status === 404 || status === 410) await PushSubscription.deleteOne({ endpoint })
        else console.error("[push] delivery failed", status ?? error)
        return false
      }
    })
  )
  return results.filter(Boolean).length
}

/** Tells everyone who may work leads. Never throws: the lead is already saved. */
export async function notifyNewLead(lead: {
  id: string
  fullName: string
  country: string
  enquiryType?: string
}) {
  try {
    if (!pushKeys()) return
    await connectDB()
    const staff = await User.find({ active: { $ne: false } })
      .select("role")
      .lean<{ _id: unknown; role: Role }[]>()
    await sendPush(
      staff.filter((s) => can(s.role, "leads.manage")).map((s) => String(s._id)),
      {
        title: lead.enquiryType ? `New enquiry: ${lead.enquiryType}` : "New lead",
        body: `${lead.fullName} · ${lead.enquiryType ? "contact form" : lead.country}`,
        url: `/admin/leads/${lead.id}`,
      }
    )
  } catch (error) {
    console.error("[push] new lead notification failed", error)
  }
}

/** Alerts admins when MongoDB storage crosses 75% (warning) or 90% (critical). */
export async function notifyStorageWarning(info: {
  level: "warning" | "critical"
  usedMB: number
  quotaMB: number
  percent: number
}): Promise<number> {
  try {
    if (!pushKeys()) return 0
    await connectDB()
    const staff = await User.find({ active: { $ne: false } })
      .select("role")
      .lean<{ _id: unknown; role: Role }[]>()
    const adminIds = staff
      .filter((s) => can(s.role, "settings.manage"))
      .map((s) => String(s._id))
    if (adminIds.length === 0) return 0

    const pct = Math.round(info.percent)
    return await sendPush(adminIds, {
      title:
        info.level === "critical"
          ? `Database almost full (${pct}%)`
          : `Database storage warning (${pct}%)`,
      body: `${info.usedMB.toFixed(1)} MB of ${info.quotaMB} MB used · Export leads or clean up old data.`,
      url: "/admin#database-storage",
    })
  } catch (error) {
    console.error("[push] storage warning notification failed", error)
    return 0
  }
}
