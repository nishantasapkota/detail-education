"use client"

import { ChevronDown, ExternalLink, LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState, useTransition } from "react"

import { signOutAction } from "@/app/(auth)/actions"
import {
  findNavContext,
  isNavItemActive,
  navForRole,
  type NavGroup,
} from "@/components/admin/nav"
import { ROLE_LABELS, type Role } from "@/lib/auth/roles"
import { cn } from "@/lib/utils"

export type NavBadges = {
  newLeads?: number
  newApplications?: number
}

const STORAGE_KEY = "detail-admin-collapsed-groups"

/** Role-filtered collapsible navigation used in the desktop rail and mobile drawer. */
export function AdminNav({
  role,
  badges,
  onNavigate,
}: {
  role: Role
  badges?: NavBadges
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const groups = navForRole(role)
  const { group: activeGroup } = findNavContext(pathname)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, boolean>
        if (parsed && typeof parsed === "object") setCollapsed(parsed)
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  const toggleGroup = (id: string) => {
    setCollapsed((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }

  const overview = groups.find((g) => g.id === "overview")
  const sections = groups.filter((g) => g.id !== "overview")

  return (
    <nav className="flex flex-1 flex-col gap-4 px-3 py-4" aria-label="Admin navigation">
      {overview && (
        <ul className="space-y-0.5">
          {overview.items.map((item) => (
            <NavLinkItem
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={isNavItemActive(pathname, item.href)}
              badge={item.badgeKey ? badges?.[item.badgeKey] : undefined}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}

      <div className="space-y-2">
        {sections.map((group) => (
          <CollapsibleGroup
            key={group.id}
            group={group}
            pathname={pathname}
            badges={badges}
            // Always keep the active group open so users never lose orientation.
            open={activeGroup?.id === group.id || !collapsed[group.id]}
            onToggle={() => toggleGroup(group.id)}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </nav>
  )
}

function CollapsibleGroup({
  group,
  pathname,
  badges,
  open,
  onToggle,
  onNavigate,
}: {
  group: NavGroup
  pathname: string
  badges?: NavBadges
  open: boolean
  onToggle: () => void
  onNavigate?: () => void
}) {
  const groupBadgeTotal = group.items.reduce(
    (sum, item) => sum + (item.badgeKey ? (badges?.[item.badgeKey] ?? 0) : 0),
    0
  )

  return (
    <div className="border-t border-white/8 pt-2.5 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="group flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-white/45 uppercase transition-colors hover:text-white/75"
      >
        <span className="flex items-center gap-2">
          {group.label}
          {!open && groupBadgeTotal > 0 && (
            <span className="rounded-full bg-brand-gold px-1.5 py-0.2 text-[10px] font-bold text-brand-forest tabular-nums">
              {groupBadgeTotal}
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "size-3.5 text-white/35 transition-transform duration-200 group-hover:text-white/65",
            !open && "-rotate-90"
          )}
        />
      </button>

      {open && (
        <ul className="mt-1 space-y-0.5">
          {group.items.map((item) => (
            <NavLinkItem
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={isNavItemActive(pathname, item.href)}
              badge={item.badgeKey ? badges?.[item.badgeKey] : undefined}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function NavLinkItem({
  href,
  label,
  icon: Icon,
  active,
  badge,
  onNavigate,
}: {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  active: boolean
  badge?: number
  onNavigate?: () => void
}) {
  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors duration-150",
          active
            ? "bg-white/12 font-medium text-white shadow-2xs"
            : "text-white/70 hover:bg-white/6 hover:text-white"
        )}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-r-full bg-brand-gold"
          />
        )}
        <Icon
          className={cn(
            "size-4 shrink-0 transition-colors",
            active ? "text-brand-gold" : "text-white/45"
          )}
        />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {typeof badge === "number" && badge > 0 && (
          <span
            title={`${badge} new`}
            className={cn(
              "rounded-full px-1.5 py-0.2 text-[11px] font-semibold tabular-nums",
              active
                ? "bg-brand-gold text-brand-forest"
                : "bg-brand-gold/20 text-brand-gold"
            )}
          >
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </Link>
    </li>
  )
}

export function AdminBrand() {
  return (
    <Link href="/admin" className="group flex items-center gap-3">
      <span className="flex size-8 items-center justify-center rounded-lg bg-brand-gold font-serif text-lg font-bold text-brand-forest shadow-xs transition-transform duration-200 group-hover:scale-[1.03]">
        D
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-wider text-white uppercase">
          Detail
        </span>
        <span className="block text-[10px] font-medium tracking-widest text-white/50 uppercase">
          Admin Console
        </span>
      </span>
    </Link>
  )
}

export function AdminSidebarFooter({ role }: { role: Role }) {
  const [signingOut, startSignOut] = useTransition()

  return (
    <div className="mt-auto shrink-0 space-y-1 border-t border-white/10 p-3">
      <Link
        href="/"
        target="_blank"
        className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-white/65 transition-colors hover:bg-white/6 hover:text-white"
      >
        <span>Open live website</span>
        <ExternalLink className="size-3.5 text-white/45" />
      </Link>
      <button
        type="button"
        disabled={signingOut}
        onClick={() => startSignOut(async () => { await signOutAction() })}
        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-white/65 transition-colors hover:bg-red-500/15 hover:text-red-200 disabled:opacity-50"
      >
        <span>{signingOut ? "Logging out…" : "Log out"}</span>
        <LogOut className="size-3.5 text-white/45" />
      </button>
      <p className="px-2.5 pt-0.5 text-[11px] text-white/35">
        Signed in as {ROLE_LABELS[role]}
      </p>
    </div>
  )
}

export function AdminSidebar({
  role,
  badges,
}: {
  role: Role
  badges?: NavBadges
}) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-white/8 bg-brand-forest-dark text-white lg:flex">
      <div className="flex h-15 shrink-0 items-center border-b border-white/10 px-5">
        <AdminBrand />
      </div>
      <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto">
        <AdminNav role={role} badges={badges} />
      </div>
      <AdminSidebarFooter role={role} />
    </aside>
  )
}
