import "jodit/es2021/jodit.min.css"

import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { after } from "next/server"
import { Suspense } from "react"

import { PageSkeleton } from "@/components/admin/page-parts"
import { AdminSidebar } from "@/components/admin/sidebar"
import { StorageWarningBanner } from "@/components/admin/storage-banner"
import { AdminTopbar } from "@/components/admin/topbar"
import { ROUTES } from "@/config/site"
import { can } from "@/lib/auth/roles"
import { getCurrentUser } from "@/lib/auth/session"
import { countNewApplications } from "@/services/application.service"
import { countNewLeads } from "@/services/lead.service"
import {
  getDatabaseStorageStats,
  maybeAlertLowStorage,
} from "@/services/storage.service"

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Detail admin" },
  robots: { index: false, follow: false },
  // Lets staff add the admin to a phone home screen, which iOS needs for notifications.
  manifest: "/admin.webmanifest",
}

/**
 * Admin shell. The session read sits behind Suspense so the frame streams
 * instantly; every page still checks its own permission (see requireUserOrRedirect).
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-theme flex h-dvh overflow-hidden bg-background text-foreground">
      <Suspense
        fallback={
          <aside className="hidden w-64 shrink-0 bg-brand-forest-dark lg:block" />
        }
      >
        <Chrome>{children}</Chrome>
      </Suspense>
    </div>
  )
}

async function Chrome({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user) redirect(ROUTES.login)

  const seesStorage = can(user.role, "settings.manage")
  const [newLeads, newApplications, storage] = await Promise.all([
    can(user.role, "leads.manage") ? countNewLeads().catch(() => 0) : 0,
    can(user.role, "applications.manage") ? countNewApplications().catch(() => 0) : 0,
    seesStorage ? getDatabaseStorageStats({ includeCollections: false }) : null,
  ])
  if (storage && storage.level !== "ok") {
    after(() => maybeAlertLowStorage(storage))
  }
  const badges = { newLeads, newApplications }

  return (
    <>
      <AdminSidebar role={user.role} badges={badges} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar
          user={{ name: user.name, email: user.email, role: user.role }}
          badges={badges}
        />
        {storage && storage.level !== "ok" && <StorageWarningBanner stats={storage} />}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
            <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
          </div>
        </main>
      </div>
    </>
  )
}
