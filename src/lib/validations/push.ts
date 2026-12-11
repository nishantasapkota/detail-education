import { z } from "zod"

/** The browser vendors' push services; the server will not post anywhere else. */
const PUSH_HOSTS = [
  "fcm.googleapis.com",
  "push.services.mozilla.com",
  "push.apple.com",
  "notify.windows.com",
]

export function isPushEndpoint(value: string) {
  try {
    const { protocol, hostname } = new URL(value)
    return (
      protocol === "https:" &&
      PUSH_HOSTS.some((host) => hostname === host || hostname.endsWith("." + host))
    )
  } catch {
    return false
  }
}

export const pushSubscriptionInputSchema = z.object({
  endpoint: z.string().max(600).refine(isPushEndpoint, "Unsupported push service"),
  keys: z.object({
    p256dh: z.string().min(1).max(200),
    auth: z.string().min(1).max(100),
  }),
})
