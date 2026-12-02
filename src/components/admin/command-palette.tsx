"use client"

import {
  ArrowRight,
  ExternalLink,
  FileText,
  Plus,
  Search,
  UserRound,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import { navForRole } from "@/components/admin/nav"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { can, type Role } from "@/lib/auth/roles"
import { cn } from "@/lib/utils"

type CommandEntry = {
  id: string
  group: string
  label: string
  description: string
  href: string
  keywords?: string
  external?: boolean
  kind: "navigate" | "create" | "page"
  icon: React.ComponentType<{ className?: string }>
}

const DIRECT_PAGES: Array<{
  key: string
  label: string
  description: string
}> = [
  { key: "home", label: "Edit Home page", description: "Hero, stats, headings and consultation copy on /" },
  { key: "about", label: "Edit About page", description: "Story, CEO message, principles and checklist on /about" },
  { key: "privacy", label: "Edit Privacy policy", description: "Legal privacy policy text on /privacy" },
  { key: "terms", label: "Edit Terms & conditions", description: "Terms and conditions text on /terms" },
]

export function AdminCommandPalette({
  role,
  open,
  onOpenChange,
}: {
  role: Role
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  // Global ⌘K / Ctrl+K shortcut.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  const allEntries = useMemo<CommandEntry[]>(() => {
    const groups = navForRole(role)
    const entries: CommandEntry[] = []

    for (const g of groups) {
      for (const item of g.items) {
        entries.push({
          id: `nav-${item.href}`,
          group: g.label,
          label: item.label,
          description: item.description,
          href: item.href,
          keywords: `${g.label} ${item.label} ${item.description}`,
          kind: "navigate",
          icon: item.icon,
        })
      }
    }

    if (can(role, "content.manage")) {
      for (const p of DIRECT_PAGES) {
        entries.push({
          id: `page-${p.key}`,
          group: "Site Pages",
          label: p.label,
          description: p.description,
          href: `/admin/pages/${p.key}`,
          keywords: `pages edit ${p.label} ${p.description}`,
          kind: "page",
          icon: FileText,
        })
      }
    }

    for (const g of groups) {
      for (const item of g.items) {
        if (item.createHref && item.createLabel) {
          entries.push({
            id: `create-${item.createHref}`,
            group: "Quick Create",
            label: item.createLabel,
            description: `Add a new entry under ${item.label}`,
            href: item.createHref,
            keywords: `create add new ${item.label} ${item.createLabel}`,
            kind: "create",
            icon: Plus,
          })
        }
      }
    }

    entries.push(
      {
        id: "account",
        group: "Account",
        label: "My account",
        description: "Update your display name or password",
        href: "/admin/account",
        keywords: "profile password account settings",
        kind: "navigate",
        icon: UserRound,
      },
      {
        id: "public-site",
        group: "Account",
        label: "Open live website",
        description: "View the public Detail website in a new tab",
        href: "/",
        keywords: "view site public preview",
        external: true,
        kind: "navigate",
        icon: ExternalLink,
      }
    )

    return entries
  }, [role])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      // Show all navigation items and quick-create actions when browsing.
      return allEntries.filter((e) => e.kind !== "page")
    }
    const tokens = q.split(/\s+/)
    return allEntries.filter((e) => {
      const hay = `${e.label} ${e.description} ${e.group} ${e.keywords ?? ""}`.toLowerCase()
      return tokens.every((t) => hay.includes(t))
    })
  }, [allEntries, query])

  // Group filtered results while preserving order
  const grouped = useMemo(() => {
    const map = new Map<string, CommandEntry[]>()
    for (const entry of filtered) {
      const list = map.get(entry.group) ?? []
      list.push(entry)
      map.set(entry.group, list)
    }
    return Array.from(map.entries())
  }, [filtered])

  const clampedIndex = filtered.length === 0 ? 0 : Math.min(selectedIndex, filtered.length - 1)

  const runEntry = (entry: CommandEntry) => {
    onOpenChange(false)
    setQuery("")
    if (entry.external) {
      window.open(entry.href, "_blank", "noopener,noreferrer")
    } else {
      router.push(entry.href)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) {
          setQuery("")
          setSelectedIndex(0)
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Quick jump menu</DialogTitle>
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault()
                setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
              } else if (e.key === "ArrowUp") {
                e.preventDefault()
                setSelectedIndex((i) =>
                  filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
                )
              } else if (e.key === "Enter" && filtered[clampedIndex]) {
                e.preventDefault()
                runEntry(filtered[clampedIndex])
              }
            }}
            placeholder="Jump to a section, edit a page, or create new…"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            aria-label="Search admin sections and actions"
          />
          <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No matching sections or actions for “{query}”.
            </p>
          ) : (
            <div className="space-y-3">
              {grouped.map(([groupLabel, items]) => (
                <div key={groupLabel}>
                  <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {groupLabel}
                  </p>
                  <ul className="space-y-0.5">
                    {items.map((entry) => {
                      const flatIndex = filtered.indexOf(entry)
                      const selected = flatIndex === clampedIndex
                      const Icon = entry.icon
                      return (
                        <li key={entry.id}>
                          <button
                            type="button"
                            onMouseEnter={() => setSelectedIndex(flatIndex)}
                            onClick={() => runEntry(entry)}
                            className={cn(
                              "flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                              selected
                                ? "bg-accent text-accent-foreground"
                                : "text-foreground hover:bg-muted/70"
                            )}
                          >
                            <span
                              className={cn(
                                "flex size-7 shrink-0 items-center justify-center rounded-md",
                                entry.kind === "create"
                                  ? "bg-brand-gold/20 text-brand-forest dark:text-brand-gold"
                                  : "bg-muted text-muted-foreground"
                              )}
                            >
                              <Icon className="size-3.5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">
                                {entry.label}
                              </span>
                              <span className="block truncate text-xs text-muted-foreground">
                                {entry.description}
                              </span>
                            </span>
                            <ArrowRight
                              className={cn(
                                "size-3.5 shrink-0 text-muted-foreground transition-opacity",
                                selected ? "opacity-100" : "opacity-0"
                              )}
                            />
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
          <span>Use ↑ ↓ to move, Enter to open</span>
          <span className="hidden sm:inline">Shortcut: ⌘K</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
