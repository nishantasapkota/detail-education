import { CalendarDays, CheckCircle2, EyeOff, Info } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { SingletonForm } from "@/components/admin/cms/singleton-form"
import { groupTabsForPath } from "@/components/admin/nav"
import {
  formatDate,
  PageHeader,
  Panel,
  SectionTabs,
  StatusPill,
} from "@/components/admin/page-parts"
import { buttonVariants } from "@/components/ui/button"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { siteSettings } from "@/lib/cms/singletons"
import { getEventPopupData } from "@/services/content.service"
import { readSingleton } from "@/services/singleton.service"

export const metadata: Metadata = { title: "Site settings" }

export default async function SiteSettingsPage() {
  const user = await requireUserOrRedirect(siteSettings.permission)
  const [{ values, updatedAt, updatedByName }, activePopup] = await Promise.all([
    readSingleton(siteSettings),
    getEventPopupData(),
  ])
  const tabs = groupTabsForPath("/admin/settings", user.role)
  const popupEnabled = Boolean(values.eventPopupEnabled)

  return (
    <>
      <PageHeader
        title="Site settings"
        description={
          updatedAt
            ? `Last edited ${formatDate(updatedAt, true)}${updatedByName ? ` by ${updatedByName}` : ""}`
            : siteSettings.description
        }
        badge={
          <StatusPill
            status={popupEnabled ? "active" : "inactive"}
            className="normal-case"
          />
        }
        actions={
          <Link
            href="/admin/events"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <CalendarDays /> Manage events
          </Link>
        }
      />

      <SectionTabs items={tabs} activeHref="/admin/settings" />

      {/* Live homepage popup status summary */}
      <Panel className="mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-start gap-3">
          {!popupEnabled ? (
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <EyeOff className="size-4" />
            </span>
          ) : activePopup ? (
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-4" />
            </span>
          ) : (
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/14 text-amber-800 dark:text-amber-300">
              <Info className="size-4" />
            </span>
          )}
          <div className="min-w-0 text-sm">
            {!popupEnabled ? (
              <>
                <p className="font-medium text-foreground">
                  Homepage event popup is disabled
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Visitors on the home page will not see any event popup until you turn it
                  on below and save.
                </p>
              </>
            ) : activePopup ? (
              <>
                <p className="font-medium text-foreground">
                  Live on the home page:{" "}
                  <span className="text-brand-forest-mid dark:text-brand-gold">
                    {activePopup.title || "Custom event poster"}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {activePopup.eventSlug
                    ? `Linked to published event /events/${activePopup.eventSlug}.`
                    : "Showing custom popup content configured below."}{" "}
                  Opens after {activePopup.delaySeconds}s and stays dismissed for the
                  visitor&apos;s session once closed.
                </p>
              </>
            ) : (
              <>
                <p className="font-medium text-foreground">
                  Popup is enabled, but nothing is scheduled to show yet
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Publish an upcoming event in{" "}
                  <Link
                    href="/admin/events"
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    Events
                  </Link>{" "}
                  or enter a custom headline / poster image below to activate it.
                </p>
              </>
            )}
          </div>
        </div>
      </Panel>

      <SingletonForm singletonKey="site-settings" values={values} />
    </>
  )
}
