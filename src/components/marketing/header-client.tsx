"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Clock3, Mail, MapPin, Menu, Phone } from "lucide-react"

import { GoldButton } from "@/components/marketing/gold-button"
import { Logo } from "@/components/marketing/logo"
import { WhatsAppIcon } from "@/components/marketing/whatsapp-icon"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { NAV_LINKS } from "@/config/marketing"
import { cn } from "@/lib/utils"

export type HeaderSocialKey = "facebook" | "instagram" | "youtube" | "tiktok" | "linkedin"

export type HeaderSocialItem = {
  key: HeaderSocialKey
  label: string
  href: string
  external: boolean
}

export type HeaderBusinessInfo = {
  phone: string
  email: string
  address: string
  hours: string
  whatsappUrl: string
  socials: HeaderSocialItem[]
}

function SocialSvg({ socialKey }: { socialKey: HeaderSocialKey }) {
  switch (socialKey) {
    case "facebook":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V21M6 11h8" />
        </svg>
      )
    case "instagram":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      )
    case "youtube":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor" stroke="none" />
        </svg>
      )
    case "tiktok":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M13 3v12.5a3.5 3.5 0 1 1-3.5-3.5" />
          <path d="M13 3c.5 2.8 2.6 4.6 5.5 4.8" />
        </svg>
      )
    case "linkedin":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" />
          <path d="M8 11v5M8 8v.01M12 16v-5m0 2a2 2 0 0 1 4 0v3" />
        </svg>
      )
  }
}

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

function telHref(phone: string) {
  return "tel:" + phone.replace(/[^\d+]/g, "")
}

export function MarketingHeaderClient({ info }: { info: HeaderBusinessInfo }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Layer 1: Compact Brand Masthead (contact & office left · large logo center · socials & actions right) */}
      <header className="relative z-40 border-t-2 border-brand-forest-dark bg-gradient-to-b from-white via-[#fdfbf7] to-white">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-2 sm:px-6 lg:gap-6 lg:px-12 lg:py-2.5">
          {/* Left: mobile menu trigger; stacked contact, hours & office on desktop */}
          <div className="flex items-center justify-start">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                aria-label="Open navigation menu"
                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-brand-border bg-white text-brand-forest transition-colors duration-200 hover:bg-brand-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest md:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent
                side="left"
                className="border-brand-border bg-white text-brand-charcoal [color-scheme:light]"
              >
                <SheetHeader className="border-b border-brand-border pb-4">
                  <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                  <div onClick={() => setMobileOpen(false)}>
                    <Logo className="w-fit" />
                  </div>
                </SheetHeader>
                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-2"
                >
                  {NAV_LINKS.map((l) => {
                    const active = isActivePath(pathname, l.href)
                    return (
                      <Link
                        key={l.href}
                        href={l.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center rounded-lg px-3.5 text-base font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest",
                          active
                            ? "bg-brand-mint/70 font-semibold text-brand-forest"
                            : "text-brand-charcoal/85 hover:bg-brand-cream hover:text-brand-forest"
                        )}
                      >
                        {l.label}
                      </Link>
                    )
                  })}
                </nav>
                <SheetFooter className="border-t border-brand-border pt-4">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5 text-xs text-brand-muted">
                      {info.phone && (
                        <a
                          href={telHref(info.phone)}
                          className="inline-flex items-center gap-2 text-brand-forest hover:text-brand-forest-mid"
                        >
                          <Phone className="size-3.5 text-brand-gold" aria-hidden="true" />
                          <span>{info.phone}</span>
                        </a>
                      )}
                      {info.email && (
                        <a
                          href={`mailto:${info.email}`}
                          className="inline-flex items-center gap-2 text-brand-forest hover:text-brand-forest-mid"
                        >
                          <Mail className="size-3.5 text-brand-gold" aria-hidden="true" />
                          <span className="truncate">{info.email}</span>
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2" aria-label="Social media links">
                      {info.socials.map((s) =>
                        s.external ? (
                          <a
                            key={s.key}
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={s.label}
                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-brand-border bg-brand-cream text-brand-forest transition-colors duration-200 hover:border-brand-gold hover:bg-brand-gold/15"
                          >
                            <SocialSvg socialKey={s.key} />
                          </a>
                        ) : (
                          <Link
                            key={s.key}
                            href={s.href}
                            aria-label={s.label}
                            onClick={() => setMobileOpen(false)}
                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-brand-border bg-brand-cream text-brand-forest transition-colors duration-200 hover:border-brand-gold hover:bg-brand-gold/15"
                          >
                            <SocialSvg socialKey={s.key} />
                          </Link>
                        )
                      )}
                    </div>
                    <div className="flex flex-col gap-2" onClick={() => setMobileOpen(false)}>
                      <GoldButton href="/online-consultation" size="sm" className="w-full">
                        Speak with us
                      </GoldButton>
                      {info.whatsappUrl && (
                        <a
                          href={info.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-brand-border bg-brand-cream px-4 text-xs font-semibold text-brand-forest transition-colors duration-200 hover:border-brand-forest/30 hover:bg-brand-mint/50"
                        >
                          <WhatsAppIcon className="size-4 text-brand-forest" />
                          Chat on WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            <div className="hidden min-w-0 flex-col gap-1.5 md:flex">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-brand-forest">
                {info.phone && (
                  <a
                    href={telHref(info.phone)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap transition-colors duration-200 hover:text-brand-gold-hover focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
                  >
                    <Phone className="size-3.5 shrink-0 text-brand-gold-hover" aria-hidden="true" />
                    <span>{info.phone}</span>
                  </a>
                )}
                {info.email && (
                  <>
                    <span aria-hidden="true" className="hidden h-3 w-px bg-brand-border xl:inline-block" />
                    <a
                      href={`mailto:${info.email}`}
                      className="hidden cursor-pointer items-center gap-1.5 truncate text-brand-charcoal/80 transition-colors duration-200 hover:text-brand-forest focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest xl:inline-flex"
                    >
                      <Mail className="size-3.5 shrink-0 text-brand-gold-hover" aria-hidden="true" />
                      <span className="truncate">{info.email}</span>
                    </a>
                  </>
                )}
              </div>

              {info.address && (
                <Link
                  href="/contact"
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-brand-muted transition-colors duration-200 hover:text-brand-forest focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
                >
                  <MapPin className="size-3.5 shrink-0 text-brand-forest/70" aria-hidden="true" />
                  <span className="max-w-[230px] truncate lg:max-w-[320px]">{info.address}</span>
                </Link>
              )}

              {info.hours && (
                <span className="hidden items-center gap-1.5 text-[11px] text-brand-muted/85 lg:inline-flex">
                  <Clock3 className="size-3 shrink-0 text-brand-forest/55" aria-hidden="true" />
                  <span className="whitespace-nowrap">{info.hours}</span>
                </span>
              )}
            </div>
          </div>

          {/* Center: prominent brand logo with clear tagline */}
          <div className="flex items-center justify-center">
            <Logo priority size="navbar" />
          </div>

          {/* Right: social links stacked above WhatsApp + primary CTA */}
          <div className="flex items-center justify-end">
            <div className="hidden flex-col items-end gap-2 md:flex">
              <div className="flex items-center gap-1.5" aria-label="Social media links">
                {info.socials.map((s) =>
                  s.external ? (
                    <a
                      key={s.key}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-brand-border/90 bg-white text-brand-forest/75 transition-colors duration-200 hover:border-brand-gold hover:bg-brand-gold/12 hover:text-brand-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
                    >
                      <SocialSvg socialKey={s.key} />
                    </a>
                  ) : (
                    <Link
                      key={s.key}
                      href={s.href}
                      aria-label={s.label}
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-brand-border/90 bg-white text-brand-forest/75 transition-colors duration-200 hover:border-brand-gold hover:bg-brand-gold/12 hover:text-brand-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
                    >
                      <SocialSvg socialKey={s.key} />
                    </Link>
                  )
                )}
              </div>

              <div className="flex items-center gap-2">
                {info.whatsappUrl && (
                  <a
                    href={info.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat on WhatsApp"
                    className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-brand-border bg-white px-3.5 py-2 text-xs font-medium text-brand-forest transition-colors duration-200 hover:border-brand-forest/30 hover:bg-brand-mint/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest lg:inline-flex"
                  >
                    <WhatsAppIcon className="size-3.5 text-brand-forest-mid" />
                    <span>WhatsApp</span>
                  </a>
                )}
                <GoldButton href="/online-consultation" size="sm">
                  Speak with us
                </GoldButton>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Layer 2: Sticky Deep-Forest Primary Navigation Bar */}
      <div className="sticky top-0 z-50 hidden border-t border-brand-gold/30 border-b border-white/10 bg-brand-forest-dark/95 backdrop-blur-md md:block">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex h-11 max-w-7xl items-center justify-center gap-6 px-6 text-[13.5px] font-medium tracking-[0.01em] text-[#f5f1e8]/80 lg:gap-9 lg:px-12"
        >
          {NAV_LINKS.map((l) => {
            const active = isActivePath(pathname, l.href)
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative cursor-pointer py-1 whitespace-nowrap transition-colors duration-200 hover:text-brand-gold focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold",
                  "after:absolute after:right-0 after:-bottom-[11px] after:left-0 after:h-[2px] after:origin-left after:rounded-full after:bg-brand-gold after:transition-transform after:duration-200",
                  active
                    ? "font-semibold text-brand-gold after:scale-x-100"
                    : "after:scale-x-0 hover:after:scale-x-100"
                )}
              >
                {l.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </>
  )
}
