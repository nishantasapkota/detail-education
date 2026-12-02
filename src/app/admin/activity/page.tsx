import { ChevronLeft, ChevronRight, History } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { groupTabsForPath } from "@/components/admin/nav"
import {
  AvatarInitials,
  EmptyState,
  formatDate,
  formatDayHeading,
  PageHeader,
  Panel,
  SectionTabs,
  StatusPill,
} from "@/components/admin/page-parts"
import { buttonVariants } from "@/components/ui/button"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { listActivity, type ActivityEntry } from "@/services/activity.service"

export const metadata: Metadata = { title: "Activity log" }

const PER_PAGE = 50

function groupByDay(items: ActivityEntry[]) {
  const groups: Array<{ heading: string; items: ActivityEntry[] }> = []
  for (const item of items) {
    const heading = formatDayHeading(item.at)
    const last = groups[groups.length - 1]
    if (last && last.heading === heading) last.items.push(item)
    else groups.push({ heading, items: [item] })
  }
  return groups
}

function actionWord(action: string) {
  const lower = action.toLowerCase()
  if (lower.startsWith("created") || lower.startsWith("added")) return "created"
  if (lower.startsWith("deleted") || lower.startsWith("removed")) return "deleted"
  return "updated"
}

export default async function ActivityPage({
  searchParams,
}: PageProps<"/admin/activity">) {
  const user = await requireUserOrRedirect("activity.view")
  const page = Math.max(Number((await searchParams).page) || 1, 1)
  const items = await listActivity(PER_PAGE + 1, page)
  const hasMore = items.length > PER_PAGE
  const visible = items.slice(0, PER_PAGE)
  const grouped = groupByDay(visible)
  const tabs = groupTabsForPath("/admin/activity", user.role)

  return (
    <>
      <PageHeader
        title="Activity log"
        description="Audit trail of edits made across leads, pages, content and staff, newest first."
      />
      <SectionTabs items={tabs} activeHref="/admin/activity" />

      <Panel className="overflow-hidden">
        {visible.length === 0 ? (
          <EmptyState
            icon={History}
            title="No activity recorded yet"
            description="Edits made by staff across the admin console will appear here."
          />
        ) : (
          <div className="divide-y divide-border/80">
            {grouped.map((group) => (
              <div key={group.heading}>
                <div className="bg-muted/35 px-5 py-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.heading}
                </div>
                <ul className="divide-y divide-border/60 text-sm">
                  {group.items.map((a) => (
                    <li
                      key={a.id}
                      className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:gap-3"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <AvatarInitials
                          name={a.actorName}
                          className="size-7 text-[11px]"
                        />
                        <span className="min-w-0 flex-1 text-sm leading-snug">
                          <span className="font-medium text-foreground">
                            {a.actorName}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            {a.action} {a.resource.toLowerCase()}
                          </span>{" "}
                          {a.href ? (
                            <Link
                              href={a.href}
                              className="font-medium text-foreground underline-offset-4 hover:underline"
                            >
                              {a.title}
                            </Link>
                          ) : (
                            <span className="font-medium text-foreground">{a.title}</span>
                          )}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 pl-10 sm:justify-end sm:pl-0">
                        <StatusPill status={actionWord(a.action)} />
                        <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                          {formatDate(a.at, true)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {(page > 1 || hasMore) && (
          <div className="flex items-center justify-between border-t border-border/80 bg-muted/15 px-4 py-3 text-xs text-muted-foreground">
            <span>Page {page}</span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={`/admin/activity?page=${page - 1}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <ChevronLeft className="size-3.5" /> Newer
                </Link>
              )}
              {hasMore && (
                <Link
                  href={`/admin/activity?page=${page + 1}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Older <ChevronRight className="size-3.5" />
                </Link>
              )}
            </div>
          </div>
        )}
      </Panel>
    </>
  )
}
