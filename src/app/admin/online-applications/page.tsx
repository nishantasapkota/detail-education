import { ExternalLink, FileCheck2, UserCheck } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { ApplicationsTable } from "@/components/admin/applications/applications-table"
import { ListToolbar } from "@/components/admin/list-toolbar"
import { groupTabsForPath } from "@/components/admin/nav"
import {
  EmptyState,
  PageHeader,
  Panel,
  SectionTabs,
} from "@/components/admin/page-parts"
import { Pagination } from "@/components/admin/pagination"
import { buttonVariants } from "@/components/ui/button"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { cn } from "@/lib/utils"
import { APPLICATION_STATUSES } from "@/lib/validations/application"
import { listApplications } from "@/services/application.service"

export const metadata: Metadata = { title: "Online Application" }

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function AdminOnlineApplicationsPage({
  searchParams,
}: PageProps<"/admin/online-applications">) {
  const user = await requireUserOrRedirect("applications.manage")
  const sp = await searchParams
  const query = {
    q: first(sp.q),
    status: first(sp.status),
    mine: first(sp.mine) === "1",
    page: Number(first(sp.page)) || 1,
  }
  const data = await listApplications({ ...query, userId: user.id })
  const tabs = groupTabsForPath("/admin/online-applications", user.role)

  const tabHref = (status?: string) => {
    const p = new URLSearchParams()
    if (status) p.set("status", status)
    if (query.q) p.set("q", query.q)
    if (query.mine) p.set("mine", "1")
    return `/admin/online-applications${p.size ? `?${p}` : ""}`
  }

  const mineHref = () => {
    const p = new URLSearchParams()
    if (query.status) p.set("status", query.status)
    if (query.q) p.set("q", query.q)
    if (!query.mine) p.set("mine", "1")
    return `/admin/online-applications${p.size ? `?${p}` : ""}`
  }

  const isFiltered = Boolean(query.q || query.status || query.mine)

  return (
    <>
      <PageHeader
        title="Online Application"
        description="Student applications submitted through /online-application, with documents hosted on Cloudinary."
        badge={
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
            {data.all}
          </span>
        }
        actions={
          <a
            href="/online-application"
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View public form
            <ExternalLink className="ml-1.5 size-3.5" />
          </a>
        }
      />

      <SectionTabs items={tabs} activeHref="/admin/online-applications" />

      <Panel className="overflow-hidden">
        {/* Stage filter strip */}
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-border/80 px-3 pt-2.5">
          {[
            { id: undefined, label: "All", n: data.all },
            ...APPLICATION_STATUSES.map((s) => ({
              id: s,
              label: s,
              n: data.byStatus[s],
            })),
          ].map((t) => {
            const active = query.status === t.id || (!query.status && !t.id)
            return (
              <Link
                key={t.label}
                href={tabHref(t.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3 pb-2.5 text-sm whitespace-nowrap capitalize transition-colors",
                  active
                    ? "border-brand-forest-mid font-medium text-foreground dark:border-brand-gold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {t.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[11px] tabular-nums",
                    active
                      ? "bg-brand-forest/10 font-medium text-brand-forest dark:bg-brand-gold/20 dark:text-brand-gold"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {t.n}
                </span>
              </Link>
            )
          })}
        </div>

        <ListToolbar
          placeholder="Search applicant, email, phone, country or course…"
          extra={
            <Link
              href={mineHref()}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors",
                query.mine
                  ? "border-brand-forest bg-brand-forest text-white dark:border-brand-gold dark:bg-brand-gold dark:text-brand-forest"
                  : "border-border bg-card text-foreground hover:bg-muted"
              )}
            >
              <UserCheck className="size-3.5" />
              Assigned to me
            </Link>
          }
        />

        {data.items.length === 0 ? (
          <EmptyState
            icon={FileCheck2}
            title={
              isFiltered
                ? "No applications match these filters"
                : "No online applications yet"
            }
            description={
              isFiltered
                ? "Try clearing your search, stage tab or assignment filter."
                : "When students complete the 4-step wizard on /online-application, their profiles and Cloudinary documents appear here."
            }
            action={
              isFiltered ? (
                <Link
                  href="/admin/online-applications"
                  className={buttonVariants({ variant: "outline" })}
                >
                  Clear filters
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ApplicationsTable items={data.items} />
        )}

        <Pagination
          basePath="/admin/online-applications"
          params={{
            q: query.q,
            status: query.status,
            mine: query.mine ? "1" : undefined,
          }}
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
        />
      </Panel>
    </>
  )
}
