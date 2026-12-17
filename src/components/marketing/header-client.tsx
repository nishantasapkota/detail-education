"use client"

import { useId, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Clock3, Menu } from "lucide-react"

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

function PhoneColorIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <circle cx="12" cy="12" r="12" fill="#16A34A" />
      <path
        d="M16.72 14.56l-1.92-.82a1.1 1.1 0 0 0-1.26.28l-.76.88a8.2 8.2 0 0 1-3.68-3.68l.88-.76a1.1 1.1 0 0 0 .28-1.26l-.82-1.92a1.1 1.1 0 0 0-1.24-.64l-1.7.38a1.1 1.1 0 0 0-.86 1.07c0 5.66 4.59 10.25 10.25 10.25a1.1 1.1 0 0 0 1.07-.86l.38-1.7a1.1 1.1 0 0 0-.62-1.22z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

function LocationColorIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path
        d="M12 2C7.86 2 4.5 5.36 4.5 9.5c0 5.18 6.45 11.49 7.12 12.13a.55.55 0 0 0 .76 0C13.05 20.99 19.5 14.68 19.5 9.5 19.5 5.36 16.14 2 12 2z"
        fill="#EA4335"
      />
      <circle cx="12" cy="9.5" r="3.1" fill="#FFFFFF" />
    </svg>
  )
}

function MailColorIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <rect x="2" y="4.5" width="20" height="15" rx="3" fill="#2563EB" />
      <path
        d="M3.5 6.3 12 12.6l8.5-6.3"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SocialBrandIcon({ socialKey }: { socialKey: HeaderSocialKey }) {
  const igGradId = useId()

  switch (socialKey) {
    case "facebook":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-full">
          <circle cx="12" cy="12" r="12" fill="#1877F2" />
          <path
            d="M15.12 13.5l.44-2.85h-2.74V8.8c0-.78.38-1.54 1.61-1.54h1.25V4.83s-1.13-.19-2.22-.19c-2.26 0-3.74 1.37-3.74 3.85v2.16H7.2v2.85h2.52v6.89a10.1 10.1 0 0 0 3.1 0V13.5h2.3z"
            fill="#FFFFFF"
          />
        </svg>
      )
    case "instagram":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-full">
          <defs>
            <radialGradient
              id={igGradId}
              cx="30%"
              cy="107%"
              r="150%"
              gradientUnits="objectBoundingBox"
            >
              <stop offset="0%" stopColor="#FDF497" />
              <stop offset="5%" stopColor="#FDF497" />
              <stop offset="45%" stopColor="#FD5949" />
              <stop offset="60%" stopColor="#D6249F" />
              <stop offset="90%" stopColor="#285AEB" />
            </radialGradient>
          </defs>
          <circle cx="12" cy="12" r="12" fill={`url(#${igGradId})`} />
          <rect
            x="6.25"
            y="6.25"
            width="11.5"
            height="11.5"
            rx="3.4"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.65"
          />
          <circle
            cx="12"
            cy="12"
            r="2.75"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.65"
          />
          <circle cx="15.35" cy="8.65" r="0.9" fill="#FFFFFF" />
        </svg>
      )
    case "youtube":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-full">
          <circle cx="12" cy="12" r="12" fill="#FF0000" />
          <path
            d="M17.85 9.15a1.85 1.85 0 0 0-1.3-1.31C15.4 7.53 12 7.53 12 7.53s-3.4 0-4.55.31a1.85 1.85 0 0 0-1.3 1.31c-.31 1.16-.31 2.85-.31 2.85s0 1.69.31 2.85a1.85 1.85 0 0 0 1.3 1.31c1.15.31 4.55.31 4.55.31s3.4 0 4.55-.31a1.85 1.85 0 0 0 1.3-1.31c.31-1.16.31-2.85.31-2.85s0-1.69-.31-2.85z"
            fill="#FFFFFF"
          />
          <path d="M10.75 14.1V9.9l3.7 2.1-3.7 2.1z" fill="#FF0000" />
        </svg>
      )
    case "tiktok":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-full">
          <circle cx="12" cy="12" r="12" fill="#010101" />
          {/* Cyan shadow layer */}
          <path
            d="M14.3 6.2c.4 1.35 1.45 2.4 2.8 2.65v2.05c-1.05-.05-2.02-.38-2.8-.92v4.12a3.7 3.7 0 1 1-3.15-3.66v2.1a1.65 1.65 0 1 0 1.15 1.57V6.2h2z"
            fill="#25F4EE"
            transform="translate(-0.55 -0.45)"
          />
          {/* Magenta shadow layer */}
          <path
            d="M14.3 6.2c.4 1.35 1.45 2.4 2.8 2.65v2.05c-1.05-.05-2.02-.38-2.8-.92v4.12a3.7 3.7 0 1 1-3.15-3.66v2.1a1.65 1.65 0 1 0 1.15 1.57V6.2h2z"
            fill="#FE2C55"
            transform="translate(0.55 0.45)"
          />
          {/* Crisp white primary glyph */}
          <path
            d="M14.3 6.2c.4 1.35 1.45 2.4 2.8 2.65v2.05c-1.05-.05-2.02-.38-2.8-.92v4.12a3.7 3.7 0 1 1-3.15-3.66v2.1a1.65 1.65 0 1 0 1.15 1.57V6.2h2z"
            fill="#FFFFFF"
          />
        </svg>
      )
    case "linkedin":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-full">
          <circle cx="12" cy="12" r="12" fill="#0A66C2" />
          <path
            d="M8.65 17H6.4v-6.8h2.25V17zM7.52 9.25a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zM17.6 17h-2.24v-3.54c0-.84-.02-1.93-1.18-1.93-1.18 0-1.36.92-1.36 1.87V17H10.6v-6.8h2.15v.93h.03c.3-.56 1.03-1.16 2.12-1.16 2.27 0 2.7 1.49 2.7 3.43V17z"
            fill="#FFFFFF"
          />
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
                          <PhoneColorIcon className="size-4 shrink-0" />
                          <span>{info.phone}</span>
                        </a>
                      )}
                      {info.email && (
                        <a
                          href={`mailto:${info.email}`}
                          className="inline-flex items-center gap-2 text-brand-forest hover:text-brand-forest-mid"
                        >
                          <MailColorIcon className="size-4 shrink-0" />
                          <span className="truncate">{info.email}</span>
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5" aria-label="Social media links">
                      {info.socials.map((s) =>
                        s.external ? (
                          <a
                            key={s.key}
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={s.label}
                            className="inline-flex size-8 cursor-pointer items-center justify-center overflow-hidden rounded-full shadow-xs transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest active:scale-95 motion-reduce:transition-none"
                          >
                            <SocialBrandIcon socialKey={s.key} />
                          </a>
                        ) : (
                          <Link
                            key={s.key}
                            href={s.href}
                            aria-label={s.label}
                            onClick={() => setMobileOpen(false)}
                            className="inline-flex size-8 cursor-pointer items-center justify-center overflow-hidden rounded-full shadow-xs transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest active:scale-95 motion-reduce:transition-none"
                          >
                            <SocialBrandIcon socialKey={s.key} />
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
                          <WhatsAppIcon className="size-4 text-[#25D366]" />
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
                    <PhoneColorIcon className="size-4 shrink-0" />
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
                      <MailColorIcon className="size-4 shrink-0" />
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
                  <LocationColorIcon className="size-4 shrink-0" />
                  <span className="max-w-[230px] truncate lg:max-w-[320px]">{info.address}</span>
                </Link>
              )}

              {info.hours && (
                <span className="hidden items-center gap-1.5 text-[11px] text-brand-muted/85 lg:inline-flex">
                  <Clock3 className="size-3.5 shrink-0 text-amber-600" aria-hidden="true" />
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
              <div className="flex items-center gap-2" aria-label="Social media links">
                {info.socials.map((s) =>
                  s.external ? (
                    <a
                      key={s.key}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="inline-flex size-7 cursor-pointer items-center justify-center overflow-hidden rounded-full shadow-xs transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest active:scale-95 motion-reduce:transition-none"
                    >
                      <SocialBrandIcon socialKey={s.key} />
                    </a>
                  ) : (
                    <Link
                      key={s.key}
                      href={s.href}
                      aria-label={s.label}
                      className="inline-flex size-7 cursor-pointer items-center justify-center overflow-hidden rounded-full shadow-xs transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest active:scale-95 motion-reduce:transition-none"
                    >
                      <SocialBrandIcon socialKey={s.key} />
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
                    <WhatsAppIcon className="size-3.5 text-[#25D366]" />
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
