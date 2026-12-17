import { Clock, Download, Inbox, UserCheck } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { AddLeadButton } from "@/components/admin/leads/add-lead"
import { ExportLeadsButton } from "@/components/admin/leads/export-leads-button"
import { LeadsTable } from "@/components/admin/leads/leads-table"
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
import { LEAD_STATUSES } from "@/lib/validations/lead"
import { CLOSED_LEAD_RETENTION_DAYS, listLeads } from "@/services/lead.service"

export const metadata: Metadata = { title: "Leads" }

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  const user = await requireUserOrRedirect("leads.manage")
  const sp = await searchParams
  const query = {
    q: first(sp.q),
    status: first(sp.status),
    mine: first(sp.mine) === "1",
    page: Number(first(sp.page)) || 1,
  }
  const data = await listLeads({ ...query, userId: user.id })
  const tabs = groupTabsForPath("/admin/leads", user.role)

  const tabHref = (status?: string) => {
    const p = new URLSearchParams()
    if (status) p.set("status", status)
    if (query.q) p.set("q", query.q)
    if (query.mine) p.set("mine", "1")
    return `/admin/leads${p.size ? `?${p}` : ""}`
  }

  const mineHref = () => {
    const p = new URLSearchParams()
    if (query.status) p.set("status", query.status)
    if (query.q) p.set("q", query.q)
    if (!query.mine) p.set("mine", "1")
    return `/admin/leads${p.size ? `?${p}` : ""}`
  }

  const isFiltered = Boolean(query.q || query.status || query.mine)
  const closedCount = data.byStatus.lost + data.byStatus.enrolled

  return (
    <>
      <PageHeader
        title="Leads"
        description="Consultation requests from the website, quiz submissions, walk-ins and calls."
        badge={
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
            {data.all}
          </span>
        }
        actions={
          <>
            <ExportLeadsButton
              status={query.status}
              q={query.q}
              mine={query.mine}
              totalAll={data.all}
              totalFiltered={data.total}
              totalClosed={closedCount}
            />
            <AddLeadButton />
          </>
        }
      />

      <SectionTabs items={tabs} activeHref="/admin/leads" />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/35 px-4 py-2.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <Clock className="size-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
          <span>
            <strong className="font-medium text-foreground">7-day auto-cleanup:</strong>{" "}
            Lost and enrolled (converted) leads are automatically deleted{" "}
            {CLOSED_LEAD_RETENTION_DAYS} days after closing to conserve database storage.
          </span>
        </span>
        {closedCount > 0 && (
          <a
            href="/api/admin/leads/export?status=closed"
            download
            className="inline-flex shrink-0 items-center gap-1.5 font-medium text-brand-forest-mid underline-offset-4 hover:underline dark:text-brand-gold"
          >
            <Download className="size-3.5" />
            Backup {closedCount} closing lead{closedCount === 1 ? "" : "s"} (.xlsx)
          </a>
        )}
      </div>

      <Panel className="overflow-hidden">
        {/* Stage filter strip */}
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-border/80 px-3 pt-2.5">
          {[
            { id: undefined, label: "All", n: data.all },
            ...LEAD_STATUSES.map((s) => ({ id: s, label: s, n: data.byStatus[s] })),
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
          placeholder="Search student name, phone or email…"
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
            icon={Inbox}
            title={isFiltered ? "No leads match these filters" : "No leads yet"}
            description={
              isFiltered
                ? "Try clearing your search, stage tab or assignment filter."
                : "New consultation requests and contact messages from the website land here."
            }
            action={
              isFiltered ? (
                <Link
                  href="/admin/leads"
                  className={buttonVariants({ variant: "outline" })}
                >
                  Clear filters
                </Link>
              ) : (
                <AddLeadButton />
              )
            }
          />
        ) : (
          <LeadsTable items={data.items} />
        )}

        <Pagination
          basePath="/admin/leads"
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
