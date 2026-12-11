import { ArrowLeft, type LucideIcon } from "lucide-react"
import Link from "next/link"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** Shared building blocks for all admin pages to guarantee a unified look & feel. */

export function PageHeader({
  title,
  description,
  back,
  badge,
  actions,
}: {
  title: string
  description?: string
  back?: { href: string; label: string }
  badge?: React.ReactNode
  actions?: React.ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to {back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  )
}

export type SectionTabItem = {
  href: string
  label: string
  icon?: LucideIcon
  badge?: number
}

/**
 * Horizontal sibling switcher placed below PageHeader for grouped admin areas
 * (e.g. Destinations / Courses / Test prep / Services / Visa roadmaps).
 */
export function SectionTabs({
  items,
  activeHref,
  className,
}: {
  items: SectionTabItem[]
  activeHref: string
  className?: string
}) {
  if (items.length <= 1) return null

  return (
    <nav
      aria-label="Section navigation"
      className={cn(
        "no-scrollbar mb-6 -mx-1 flex items-center gap-1 overflow-x-auto border-b border-border/80 px-1 pb-px",
        className
      )}
    >
      {items.map((item) => {
        const active = item.href === activeHref
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-sm whitespace-nowrap transition-colors",
              active
                ? "border-brand-forest-mid font-medium text-foreground dark:border-brand-gold"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
            )}
          >
            {Icon && (
              <Icon
                className={cn(
                  "size-3.5 shrink-0",
                  active
                    ? "text-brand-forest-mid dark:text-brand-gold"
                    : "text-muted-foreground/75"
                )}
              />
            )}
            {item.label}
            {typeof item.badge === "number" && item.badge > 0 && (
              <span
                className={cn(
                  "ml-0.5 rounded-full px-1.5 py-0.2 text-[11px] font-medium tabular-nums",
                  active
                    ? "bg-brand-forest/10 text-brand-forest dark:bg-brand-gold/20 dark:text-brand-gold"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {item.badge}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border/90 bg-card text-card-foreground shadow-xs",
        className
      )}
      {...props}
    />
  )
}

export function PanelHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3 border-b border-border/80 px-5 py-4",
        className
      )}
    >
      <div className="min-w-0">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({
  label,
  value,
  note,
  icon: Icon,
  href,
  highlight = false,
}: {
  label: string
  value: number | string
  note?: string
  icon: LucideIcon
  href?: string
  highlight?: boolean
}) {
  const inner = (
    <Panel
      className={cn(
        "flex h-full items-start justify-between gap-3 p-5 transition-all duration-200",
        href &&
          "cursor-pointer group-hover:border-brand-forest-mid/50 group-hover:shadow-sm dark:group-hover:border-brand-gold/60",
        highlight &&
          "border-brand-gold/60 bg-brand-gold/[0.04] dark:border-brand-gold/40 dark:bg-brand-gold/[0.06]"
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-1.5 font-serif text-3xl leading-none font-medium tracking-tight tabular-nums">
          {value}
        </p>
        {note && <p className="mt-1.5 text-xs text-muted-foreground">{note}</p>}
      </div>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          highlight
            ? "bg-brand-gold/20 text-brand-forest dark:text-brand-gold"
            : "bg-muted text-brand-forest-mid dark:bg-muted dark:text-brand-gold"
        )}
      >
        <Icon className="size-4.5" />
      </span>
    </Panel>
  )

  if (!href) return inner
  return (
    <Link href={href} className="group block h-full">
      {inner}
    </Link>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      {Icon && (
        <span className="mb-1 flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon className="size-5" />
        </span>
      )}
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

export function AvatarInitials({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-forest/10 text-xs font-semibold text-brand-forest dark:bg-brand-gold/15 dark:text-brand-gold",
        className
      )}
    >
      {initials || "?"}
    </span>
  )
}

const TONES: Record<string, { pill: string; dot: string }> = {
  green: {
    pill: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  amber: {
    pill: "bg-amber-500/14 text-amber-900 dark:bg-amber-500/18 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  blue: {
    pill: "bg-sky-500/12 text-sky-800 dark:bg-sky-500/16 dark:text-sky-300",
    dot: "bg-sky-500",
  },
  violet: {
    pill: "bg-violet-500/12 text-violet-800 dark:bg-violet-500/16 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  red: {
    pill: "bg-red-500/12 text-red-800 dark:bg-red-500/16 dark:text-red-300",
    dot: "bg-red-500",
  },
  gray: {
    pill: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground/60",
  },
}

/** Status words map to a semantic tone; unknown words use neutral gray. */
export const STATUS_TONE: Record<string, keyof typeof TONES> = {
  published: "green",
  active: "green",
  enrolled: "green",
  approved: "green",
  confirmed: "green",
  attended: "green",
  created: "green",
  new: "blue",
  submitted: "blue",
  seminar: "blue",
  webinar: "violet",
  workshop: "amber",
  "open day": "green",
  "university fair": "violet",
  pending: "amber",
  reviewing: "amber",
  contacted: "amber",
  updated: "amber",
  counselling: "violet",
  shortlisted: "violet",
  "in review": "violet",
  applied: "violet",
  draft: "gray",
  closed: "gray",
  inactive: "gray",
  lost: "red",
  rejected: "red",
  cancelled: "red",
  deleted: "red",
  "no show": "red",
}

export function StatusPill({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const toneKey = STATUS_TONE[status.toLowerCase()] ?? "gray"
  const tone = TONES[toneKey]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        tone.pill,
        className
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", tone.dot)} aria-hidden="true" />
      {status}
    </span>
  )
}

export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  )
}

export const formatDate = (iso: string | Date | null | undefined, withTime = false) =>
  iso
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        ...(withTime && { hour: "numeric", minute: "2-digit" }),
        timeZone: "Asia/Kathmandu",
      }).format(new Date(iso))
    : "—"

export function formatDayHeading(iso: string | Date): string {
  const tz = "Asia/Kathmandu"
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: tz,
    }).format(d)

  const target = new Date(iso)
  const now = new Date()
  const targetDay = fmt(target)
  const today = fmt(now)
  const yesterday = fmt(new Date(now.getTime() - 24 * 60 * 60 * 1000))

  if (targetDay === today) return "Today"
  if (targetDay === yesterday) return "Yesterday"
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: tz,
  }).format(target)
}
