"use client"

import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  KeyRound,
  LogOut,
  Menu,
  Search,
  UserRound,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState, useTransition } from "react"

import { signOutAction } from "@/app/(auth)/actions"
import { AdminCommandPalette } from "@/components/admin/command-palette"
import { findNavContext } from "@/components/admin/nav"
import {
  AdminBrand,
  AdminNav,
  AdminSidebarFooter,
  type NavBadges,
} from "@/components/admin/sidebar"
import { ResetPasswordDialog } from "@/components/admin/staff/reset-password-dialog"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { ROLE_LABELS, type Role } from "@/lib/auth/roles"

type Props = {
  user: { name: string; email: string; role: Role }
  badges?: NavBadges
}

const SUBPAGE_LABELS: Record<string, string> = {
  new: "Create new",
  home: "Home page",
  about: "About page",
  privacy: "Privacy policy",
  terms: "Terms & conditions",
}

function useBreadcrumbs() {
  const pathname = usePathname()
  const { group, item } = findNavContext(pathname)

  if (pathname === "/admin/account" || pathname === "/admin/profile") {
    return [
      { label: "Account", href: null },
      { label: "Profile", href: "/admin/account" },
    ]
  }

  if (!item) {
    return [{ label: "Admin", href: "/admin" }]
  }

  const crumbs: Array<{ label: string; href: string | null }> = []
  if (group && group.id !== "overview") {
    crumbs.push({ label: group.label, href: null })
  }
  crumbs.push({ label: item.label, href: item.href })

  if (pathname !== item.href && pathname.startsWith(`${item.href}/`)) {
    const rest = pathname.slice(item.href.length + 1).split("/")[0]
    if (rest) {
      crumbs.push({
        label: SUBPAGE_LABELS[rest] ?? "Edit item",
        href: null,
      })
    }
  }
  return crumbs
}

export function AdminTopbar({ user, badges }: Props) {
  const router = useRouter()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false)
  const [signingOut, startSignOut] = useTransition()
  const breadcrumbs = useBreadcrumbs()

  const initials = user.name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const handleLogout = () => {
    startSignOut(async () => {
      await signOutAction()
    })
  }

  return (
    <>
      <header className="flex h-15 shrink-0 items-center gap-3 border-b border-border/80 bg-card/90 px-4 backdrop-blur-sm lg:px-8">
        <Button
          variant="ghost"
          size="icon"
          className="cursor-pointer lg:hidden"
          aria-label="Open menu"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu />
        </Button>

        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetContent
            side="left"
            className="flex w-72 flex-col gap-0 border-none bg-brand-forest-dark p-0 text-white"
          >
            <SheetTitle className="sr-only">Admin menu</SheetTitle>
            <div className="flex h-15 shrink-0 items-center border-b border-white/10 px-5">
              <AdminBrand />
            </div>
            <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto">
              <AdminNav
                role={user.role}
                badges={badges}
                onNavigate={() => setDrawerOpen(false)}
              />
            </div>
            <AdminSidebarFooter role={user.role} />
          </SheetContent>
        </Sheet>

        {/* Contextual breadcrumbs so staff always know where they are */}
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="flex items-center gap-1 text-sm">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1
              return (
                <li
                  key={`${crumb.label}-${idx}`}
                  className="flex min-w-0 items-center gap-1"
                >
                  {idx > 0 && (
                    <ChevronRight
                      className="size-3.5 shrink-0 text-muted-foreground/60"
                      aria-hidden="true"
                    />
                  )}
                  {isLast || !crumb.href ? (
                    <span
                      className={
                        isLast
                          ? "truncate font-medium text-foreground"
                          : "hidden truncate text-muted-foreground sm:inline"
                      }
                    >
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="truncate text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Quick Jump / Command Palette trigger */}
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background/80 px-2.5 text-xs text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground sm:w-52 sm:px-3"
            aria-label="Quick jump to any section"
          >
            <Search className="size-3.5 shrink-0" />
            <span className="hidden flex-1 text-left sm:inline">Quick jump…</span>
            <kbd className="hidden rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/"
            target="_blank"
            className="hidden h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:inline-flex"
          >
            View site
            <ExternalLink className="size-3.5" />
          </Link>

          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="Account menu"
                  className="ml-0.5 flex cursor-pointer items-center gap-2 rounded-full p-0.5 pr-2 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                />
              }
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-brand-forest text-xs font-semibold text-white dark:bg-brand-gold dark:text-brand-forest">
                {initials || <UserRound className="size-4" />}
              </span>
              <span className="hidden text-left text-xs leading-tight sm:block">
                <span className="block font-medium text-foreground">{user.name}</span>
                <span className="block text-[11px] text-muted-foreground">
                  {ROLE_LABELS[user.role]}
                </span>
              </span>
              <ChevronDown
                className="hidden size-3.5 text-muted-foreground sm:block"
                aria-hidden="true"
              />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-60 p-1.5">
              {/* Base UI requires DropdownMenuLabel to live inside DropdownMenuGroup. */}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-2 py-1.5 font-normal">
                  <span className="block text-sm font-medium text-foreground">
                    {user.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuItem
                  className="cursor-pointer py-2"
                  onClick={() => router.push("/admin/account")}
                >
                  <UserRound />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer py-2"
                  onClick={() => setResetPasswordOpen(true)}
                >
                  <KeyRound />
                  Reset password
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant="destructive"
                  className="cursor-pointer py-2"
                  disabled={signingOut}
                  onClick={handleLogout}
                >
                  <LogOut />
                  {signingOut ? "Logging out…" : "Log out"}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <AdminCommandPalette
        role={user.role}
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
      />

      <ResetPasswordDialog
        open={resetPasswordOpen}
        onOpenChange={setResetPasswordOpen}
      />
    </>
  )
}
