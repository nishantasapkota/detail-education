import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Globe,
  Inbox,
  Newspaper,
  PanelsTopLeft,
  PenSquare,
  UserRoundCheck,
  UsersRound,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { AddLeadButton } from "@/components/admin/leads/add-lead"
import { navForRole } from "@/components/admin/nav"
import { DatabaseStorageCard } from "@/components/admin/storage-card"
import {
  AvatarInitials,
  EmptyState,
  formatDate,
  PageHeader,
  Panel,
  PanelHeader,
  StatCard,
  StatusPill,
} from "@/components/admin/page-parts"
import { buttonVariants } from "@/components/ui/button"
import { can } from "@/lib/auth/roles"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { RESOURCES } from "@/lib/cms/registry"
import { cn } from "@/lib/utils"
import { listActivity } from "@/services/activity.service"
import { countItems } from "@/services/cms.service"
import { leadStats } from "@/services/lead.service"
import { getDatabaseStorageStats } from "@/services/storage.service"

export const metadata: Metadata = { title: "Dashboard" }

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Kathmandu",
    }).format(new Date())
  )
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
}

const PIPELINE_BAR: Record<string, string> = {
  new: "bg-sky-500",
  contacted: "bg-amber-500",
  counselling: "bg-violet-500",
  applied: "bg-indigo-500",
  enrolled: "bg-emerald-500",
  lost: "bg-red-400/80",
}

export default async function DashboardPage() {
  const user = await requireUserOrRedirect("dashboard.view")
  const seesLeads = can(user.role, "leads.manage")
  const seesContent = can(user.role, "content.manage")
  const seesEvents = can(user.role, "events.manage")
  const seesActivity = can(user.role, "activity.view")
  const seesStorage = can(user.role, "settings.manage")

  const [
    leads,
    publishedArticles,
    draftArticles,
    destinationsCount,
    universitiesCount,
    coursesCount,
    testPrepCount,
    servicesCount,
    roadmapsCount,
    testimonialsCount,
    visasCount,
    videosCount,
    eventsCount,
    teamCount,
    partnersCount,
    processCount,
    activity,
    storage,
  ] = await Promise.all([
    seesLeads ? leadStats() : null,
    countItems(RESOURCES.articles, { status: "published" }),
    countItems(RESOURCES.articles, { status: "draft" }),
    countItems(RESOURCES.destinations),
    countItems(RESOURCES.universities),
    countItems(RESOURCES.courses),
    countItems(RESOURCES["test-prep"]),
    countItems(RESOURCES.services),
    countItems(RESOURCES.documentation),
    countItems(RESOURCES.testimonials),
    countItems(RESOURCES.visas),
    countItems(RESOURCES["video-stories"]),
    seesEvents ? countItems(RESOURCES.events) : 0,
    countItems(RESOURCES.team),
    countItems(RESOURCES.partners),
    countItems(RESOURCES["process-steps"]),
    seesActivity ? listActivity(8) : null,
    seesStorage ? getDatabaseStorageStats({ includeCollections: true }) : null,
  ])

  const countsByHref: Record<string, number> = {
    "/admin/events": eventsCount,
    "/admin/destinations": destinationsCount,
    "/admin/universities": universitiesCount,
    "/admin/courses": coursesCount,
    "/admin/test-prep": testPrepCount,
    "/admin/services": servicesCount,
    "/admin/documentation": roadmapsCount,
    "/admin/articles": publishedArticles + draftArticles,
    "/admin/testimonials": testimonialsCount,
    "/admin/visas": visasCount,
    "/admin/video-stories": videosCount,
    "/admin/team": teamCount,
    "/admin/partners": partnersCount,
    "/admin/process-steps": processCount,
  }

  const totalLeadsInPipeline =
    leads?.byStatus.reduce((sum, s) => sum + s.count, 0) ?? 0
  const maxStatus = Math.max(1, ...(leads?.byStatus.map((s) => s.count) ?? [1]))

  // Workspace hub groups (exclude overview & settings to keep focus on day-to-day content & ops)
  const workspaceGroups = navForRole(user.role).filter(
    (g) => g.id !== "overview" && g.id !== "settings"
  )

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${user.name.split(" ")[0]}`}
        description="Here is a snapshot of student enquiries, website content, and shortcuts to get things done."
        actions={
          <>
            {seesContent && (
              <Link
                href="/admin/pages"
                className={buttonVariants({ variant: "outline" })}
              >
                <PanelsTopLeft /> Edit site pages
              </Link>
            )}
            {seesContent && (
              <Link
                href="/admin/articles/new"
                className={buttonVariants({ variant: seesLeads ? "outline" : "default" })}
              >
                <PenSquare /> New article
              </Link>
            )}
            {seesLeads && <AddLeadButton />}
          </>
        }
      />

      {/* Primary KPI row */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {leads ? (
          <>
            <StatCard
              label="New leads (7 days)"
              value={leads.newThisWeek}
              note="From website, quiz & walk-ins"
              icon={Inbox}
              href="/admin/leads?status=new"
            />
            <StatCard
              label="Unassigned new"
              value={leads.unassignedNew}
              note={
                leads.unassignedNew > 0
                  ? "Needs a counsellor assigned"
                  : "All new leads assigned"
              }
              icon={UserRoundCheck}
              href="/admin/leads?status=new"
              highlight={leads.unassignedNew > 0}
            />
            <StatCard
              label="Active pipeline"
              value={leads.open}
              note="New through applied"
              icon={UsersRound}
              href="/admin/leads"
            />
            {seesContent ? (
              <StatCard
                label="Published articles"
                value={publishedArticles}
                note={`${draftArticles} draft${draftArticles === 1 ? "" : "s"} in progress`}
                icon={Newspaper}
                href="/admin/articles?filter=published"
              />
            ) : (
              <StatCard
                label="Events"
                value={eventsCount}
                note="Seminars, webinars & open days"
                icon={CalendarDays}
                href="/admin/events"
              />
            )}
          </>
        ) : (
          <>
            <StatCard
              label="Published articles"
              value={publishedArticles}
              note={`${draftArticles} draft${draftArticles === 1 ? "" : "s"} in progress`}
              icon={Newspaper}
              href="/admin/articles"
            />
            <StatCard
              label="Destinations"
              value={destinationsCount}
              note="Country study guides"
              icon={Globe}
              href="/admin/destinations"
            />
            <StatCard
              label="Courses"
              value={coursesCount}
              note="Degree pages live"
              icon={BookOpen}
              href="/admin/courses"
            />
            <StatCard
              label="Visa wins & stories"
              value={visasCount + testimonialsCount + videosCount}
              note="Testimonials, photos & videos"
              icon={PanelsTopLeft}
              href="/admin/testimonials"
            />
          </>
        )}
      </div>

      {/* Leads & Pipeline workspace (for Admins & Counsellors) */}
      {leads && (
        <div className="mb-6 grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
          <Panel>
            <PanelHeader
              title="Latest student leads"
              description="Most recent enquiries across all channels"
              actions={
                <Link
                  href="/admin/leads"
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  View all <ArrowUpRight className="size-3.5" />
                </Link>
              }
            />
            {leads.recent.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="No leads yet"
                description="Consultation requests from the website and walk-ins appear here."
                action={<AddLeadButton />}
              />
            ) : (
              <ul className="divide-y divide-border/70">
                {leads.recent.map((lead) => (
                  <li key={lead.id}>
                    <Link
                      href={`/admin/leads/${lead.id}`}
                      className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/50"
                    >
                      <AvatarInitials name={lead.fullName} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground group-hover:underline">
                          {lead.fullName}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {lead.country} · {lead.studyLevel}
                          {lead.assignedName ? ` · ${lead.assignedName}` : " · Unassigned"}
                        </span>
                      </span>
                      <StatusPill status={lead.status} />
                      <span className="hidden w-20 text-right text-xs text-muted-foreground sm:block">
                        {formatDate(lead.createdAt)}
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <PanelHeader
              title="Lead pipeline"
              description={`${totalLeadsInPipeline} total leads across stages`}
            />
            <ul className="space-y-3.5 p-5">
              {leads.byStatus.map((stage) => {
                const pct =
                  totalLeadsInPipeline > 0
                    ? Math.round((stage.count / totalLeadsInPipeline) * 100)
                    : 0
                return (
                  <li key={stage.status}>
                    <Link
                      href={`/admin/leads?status=${stage.status}`}
                      className="group block rounded-md py-0.5"
                    >
                      <span className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium capitalize text-foreground group-hover:underline">
                          {stage.status}
                        </span>
                        <span className="tabular-nums text-muted-foreground">
                          <strong className="font-semibold text-foreground">
                            {stage.count}
                          </strong>{" "}
                          ({pct}%)
                        </span>
                      </span>
                      <span className="block h-2 overflow-hidden rounded-full bg-muted">
                        <span
                          className={cn(
                            "block h-full rounded-full transition-all duration-300",
                            PIPELINE_BAR[stage.status] ?? "bg-brand-forest-mid"
                          )}
                          style={{
                            width:
                              stage.count > 0
                                ? `${Math.max(4, (stage.count / maxStatus) * 100)}%`
                                : "0%",
                          }}
                        />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Panel>
        </div>
      )}

      {/* Workspace Hub + Right Column (Database Storage & Recent Activity) */}
      <div
        className={cn(
          "grid items-start gap-6",
          activity || storage ? "lg:grid-cols-[1.45fr_1fr]" : "grid-cols-1"
        )}
      >
        <Panel>
          <PanelHeader
            title="Manage website & programs"
            description="Everything organised by category — jump straight into any section"
          />
          <div className="divide-y divide-border/70">
            {workspaceGroups.map((group) => (
              <div key={group.id} className="p-5">
                <p className="mb-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.label}
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const count = countsByHref[item.href]
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group flex items-center gap-3 rounded-lg border border-border/70 bg-background/50 p-3 transition-all duration-150 hover:border-brand-forest-mid/50 hover:bg-card hover:shadow-2xs dark:hover:border-brand-gold/50"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-brand-forest-mid transition-colors group-hover:bg-brand-forest group-hover:text-white dark:text-brand-gold dark:group-hover:bg-brand-gold dark:group-hover:text-brand-forest">
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-foreground">
                              {item.label}
                            </span>
                            {typeof count === "number" && (
                              <span className="rounded-full bg-muted px-1.5 py-0.2 text-[11px] font-medium tabular-nums text-muted-foreground">
                                {count}
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {item.description}
                          </span>
                        </span>
                        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {(storage || activity) && (
          <div className="space-y-6">
            {storage && <DatabaseStorageCard stats={storage} />}

            {activity && (
              <Panel>
                <PanelHeader
                  title="Recent activity"
                  description="Latest edits across the admin"
                  actions={
                    <Link
                      href="/admin/activity"
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      View all <ArrowUpRight className="size-3.5" />
                    </Link>
                  }
                />
                {activity.length === 0 ? (
                  <EmptyState
                    title="No activity yet"
                    description="Changes made by staff will appear here."
                  />
                ) : (
                  <ul className="divide-y divide-border/70 text-sm">
                    {activity.map((entry) => (
                      <li key={entry.id} className="flex items-start gap-3 px-5 py-3">
                        <AvatarInitials
                          name={entry.actorName}
                          className="mt-0.5 size-7 text-[11px]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs leading-relaxed text-foreground">
                            <span className="font-medium">{entry.actorName}</span>{" "}
                            <span className="text-muted-foreground">
                              {entry.action} {entry.resource.toLowerCase()}
                            </span>{" "}
                            {entry.href ? (
                              <Link
                                href={entry.href}
                                className="font-medium underline-offset-4 hover:underline"
                              >
                                {entry.title}
                              </Link>
                            ) : (
                              <span className="font-medium">{entry.title}</span>
                            )}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {formatDate(entry.at, true)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            )}
          </div>
        )}
      </div>
    </>
  )
}
