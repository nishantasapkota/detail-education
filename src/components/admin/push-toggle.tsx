"use client"

import { useEffect, useState, useTransition } from "react"
import { Bell } from "lucide-react"
import { toast } from "sonner"

import {
  disablePushAction,
  enablePushAction,
  testPushAction,
} from "@/app/admin/account/actions"
import { Panel } from "@/components/admin/page-parts"
import { Button } from "@/components/ui/button"

function toKey(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/")
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
}

/** Turns new-lead notifications on or off for this browser. */
export function PushToggle({ publicKey }: { publicKey: string | null }) {
  const [supported, setSupported] = useState<boolean | null>(null)
  const [subscription, setSubscription] = useState<PushSubscription | null>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    const check = async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        return setSupported(false)
      }
      const registration = await navigator.serviceWorker.register("/sw.js")
      setSubscription(await registration.pushManager.getSubscription())
      setSupported(true)
    }
    check().catch(() => setSupported(false))
  }, [])

  const enable = () =>
    startTransition(async () => {
      try {
        if ((await Notification.requestPermission()) !== "granted") {
          toast.error("Notifications are blocked. Allow them in your browser settings.")
          return
        }
        const registration = await navigator.serviceWorker.ready
        const created = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: toKey(publicKey!),
        })
        const result = await enablePushAction(created.toJSON())
        if (!result.success) {
          await created.unsubscribe()
          toast.error(result.error.message)
          return
        }
        setSubscription(created)
        toast.success("Notifications are on for this device.")
      } catch {
        toast.error("Could not turn on notifications on this device.")
      }
    })

  const disable = () =>
    startTransition(async () => {
      if (!subscription) return
      await disablePushAction(subscription.endpoint)
      await subscription.unsubscribe()
      setSubscription(null)
    })

  const test = () =>
    startTransition(async () => {
      const result = await testPushAction()
      if (result.success && result.data > 0) toast.success("Test notification sent.")
      else toast.error("Could not send. Turn notifications off and on, then retry.")
    })

  return (
    <Panel className="p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Bell className="size-4" /> New lead notifications
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {!publicKey
          ? "Not set up yet: the server has no notification keys (see .env.example)."
          : supported === false
            ? "This browser does not support notifications. On iPhone, add the admin to your home screen first, then open it from there."
            : "Get an alert on this device when a new enquiry arrives."}
      </p>
      {publicKey && supported && (
        <div className="mt-4 flex flex-wrap gap-2">
          {subscription ? (
            <>
              <Button type="button" size="sm" onClick={test} disabled={pending}>
                Send test
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={disable} disabled={pending}>
                Turn off
              </Button>
            </>
          ) : (
            <Button type="button" size="sm" onClick={enable} disabled={pending}>
              Turn on
            </Button>
          )}
        </div>
      )}
    </Panel>
  )
}
