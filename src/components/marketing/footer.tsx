import Link from "next/link"
import { ArrowUpRight, Clock3, Mail, MapPin, Phone } from "lucide-react"

import { GoldButton } from "@/components/marketing/gold-button"
import { Logo } from "@/components/marketing/logo"
import { WhatsAppIcon } from "@/components/marketing/whatsapp-icon"
import { Reveal } from "@/components/motion/reveal"
import { getBusiness } from "@/services/content.service"

const STUDY_ABROAD = [
  { href: "/destinations", label: "Destinations" },
  { href: "/universities", label: "Universities" },
  { href: "/courses", label: "Courses" },
  { href: "/services", label: "Services" },
  { href: "/test-preparation", label: "Test preparation" },
  { href: "/success-stories", label: "Student stories" },
]

const DISCOVER = [
  { href: "/about", label: "About us" },
  { href: "/founder", label: "Founder’s note" },
  { href: "/journal", label: "Journal" },
  { href: "/guides", label: "Guides" },
  { href: "/event", label: "Events" },
]

const STUDENT_SUPPORT = [
  { href: "/online-consultation", label: "Online consultation" },
  { href: "/online-application", label: "Application support" },
  { href: "/student-counseling", label: "Student counselling" },
  { href: "/contact", label: "Contact us" },
]

const SOCIALS = [
  {
    key: "facebook",
    label: "Facebook",
    icon: <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V21M6 11h8" />,
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: (
      <>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: (
      <>
        <path d="M13 3v12.5a3.5 3.5 0 1 1-3.5-3.5" />
        <path d="M13 3c.5 2.8 2.6 4.6 5.5 4.8" />
      </>
    ),
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" />
        <path d="M8 11v5M8 8v.01M12 16v-5m0 2a2 2 0 0 1 4 0v3" />
      </>
    ),
  },
] as const

function firstValue(value: string) {
  return (
    value
      .split(/[\n,]/)
      .map((item) => item.trim())
      .find(Boolean) ?? ""
  )
}

function telHref(phone: string) {
  return "tel:" + phone.replace(/[^\d+]/g, "")
}

export async function MarketingFooter() {
  const b = await getBusiness()
  const socials = SOCIALS.filter((s) => b[s.key])
  const branches = b.branches ?? []
  const primaryBranch = branches[0]
  const primaryPhone =
    (primaryBranch ? firstValue(primaryBranch.phones) : "") || b.phone
  const primaryEmail =
    (primaryBranch ? firstValue(primaryBranch.emails) : "") || b.email
  const primaryAddress = primaryBranch?.address || b.address
  const primaryHours = primaryBranch?.hours || b.hours
  const primaryMapUrl =
    primaryBranch?.mapUrl ||
    b.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(primaryAddress)

  return (
    <footer className="relative isolate overflow-hidden bg-brand-forest-dark text-[#f5f1e8]">
      {/* Subtle top brass hairline & atmospheric corner glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-gold/55 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-8%] size-[30rem] rounded-full bg-brand-gold/[0.08] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-48 left-[-10%] size-[28rem] rounded-full border border-white/[0.05]"
      />

      <div className="relative mx-auto max-w-7xl px-6 pt-16 pb-10 lg:px-12 lg:pt-20 lg:pb-12">
        {/* Top Editorial Action Band */}
        <Reveal
          y={20}
          className="flex flex-col justify-between gap-8 border-b border-white/12 pb-12 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-3 font-mono text-[11px] font-medium tracking-[0.2em] text-brand-gold uppercase">
              <span aria-hidden className="h-px w-8 bg-brand-gold/75" />
              Detail Education Consultancy
            </p>
            <h2 className="mt-4 font-serif text-3xl leading-[1.1] tracking-tight text-balance text-[#f5f1e8] sm:text-4xl">
              Big study plans, handled{" "}
              <em className="font-normal text-brand-gold italic">in quiet detail.</em>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <GoldButton href="/online-consultation" size="sm">
              Book free counselling
            </GoldButton>
            <a
              href={b.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.05] px-5 text-xs font-semibold text-[#f5f1e8] transition-colors duration-200 hover:border-brand-gold/70 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold sm:text-sm"
            >
              <WhatsAppIcon className="size-4 text-brand-gold" />
              Chat on WhatsApp
            </a>
          </div>
        </Reveal>

        {/* Main Brand & Navigation Grid */}
        <Reveal
          stagger={0.07}
          y={22}
          className="grid grid-cols-1 gap-12 py-14 lg:grid-cols-12 lg:gap-10"
        >
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="inline-flex rounded-2xl bg-[#fdfbf7] px-4 py-2.5 shadow-lg shadow-black/25 ring-1 ring-white/20">
              <Logo />
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-emerald-100/75">
              {b.tagline}
            </p>

            {/* Social Icon Row */}
            <ul
              aria-label="Social media"
              className="mt-6 flex flex-wrap items-center gap-2.5"
            >
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={b[s.key]!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#f5f1e8] transition-colors duration-200 hover:border-brand-gold hover:bg-brand-gold/15 hover:text-brand-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    <svg
                      aria-hidden
                      viewBox="0 0 24 24"
                      className="size-[18px]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {s.icon}
                    </svg>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={b.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-brand-gold/45 bg-brand-gold/15 text-brand-gold transition-colors duration-200 hover:bg-brand-gold hover:text-brand-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                >
                  <WhatsAppIcon className="size-[18px]" />
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5 lg:gap-6">
            <FooterNavColumn title="Study abroad" links={STUDY_ABROAD} />
            <FooterNavColumn title="Discover" links={DISCOVER} />
            <FooterNavColumn
              title="Support"
              links={STUDENT_SUPPORT}
              className="col-span-2 sm:col-span-1"
            />
          </div>

          {/* Direct Head Office Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-medium tracking-[0.18em] text-brand-gold uppercase">
              Direct contact
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-emerald-100/80">
              <li className="flex items-start gap-3">
                <MapPin
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-brand-gold/90"
                />
                <span className="leading-relaxed">{primaryAddress}</span>
              </li>
              {primaryHours && (
                <li className="flex items-start gap-3">
                  <Clock3
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-brand-gold/90"
                  />
                  <span>{primaryHours}</span>
                </li>
              )}
              {primaryPhone && (
                <li className="flex items-start gap-3">
                  <Phone
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-brand-gold/90"
                  />
                  <a
                    href={telHref(primaryPhone)}
                    className="cursor-pointer transition-colors duration-200 hover:text-brand-gold focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    {primaryPhone}
                  </a>
                </li>
              )}
              {primaryEmail && (
                <li className="flex items-start gap-3">
                  <Mail
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-brand-gold/90"
                  />
                  <a
                    href={`mailto:${primaryEmail}`}
                    className="cursor-pointer break-all transition-colors duration-200 hover:text-brand-gold focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    {primaryEmail}
                  </a>
                </li>
              )}
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-xs font-medium">
              <a
                href={primaryMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex cursor-pointer items-center gap-1.5 text-brand-gold transition-colors duration-200 hover:text-[#f5f1e8] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
              >
                Open in Maps
                <ArrowUpRight
                  aria-hidden
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
              <Link
                href="/#consultation"
                className="cursor-pointer text-emerald-100/80 transition-colors duration-200 hover:text-[#f5f1e8] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
              >
                Arrange office visit
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Nepal Offices Directory Strip */}
        {branches.length > 0 && (
          <Reveal
            y={18}
            className="border-t border-white/12 py-8"
            aria-label="Office locations across Nepal"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-emerald-100/65 uppercase">
                Offices across Nepal
              </p>
              <Link
                href="/contact"
                className="group inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-brand-gold transition-colors duration-200 hover:text-[#f5f1e8]"
              >
                View maps &amp; branch details
                <ArrowUpRight
                  aria-hidden
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {branches.map((office) => {
                const phone = firstValue(office.phones)
                const mapUrl =
                  office.mapUrl ||
                  "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(office.address)

                return (
                  <article
                    key={office.name + office.address}
                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-200 hover:border-brand-gold/40 hover:bg-white/[0.055]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-serif text-lg font-medium text-[#f5f1e8]">
                          {office.name}
                        </h3>
                        <a
                          href={mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Directions to ${office.name}`}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] font-medium text-brand-gold transition-colors hover:text-[#f5f1e8] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                        >
                          Map
                          <ArrowUpRight aria-hidden className="size-3.5" />
                        </a>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/75">
                        {office.address}
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-emerald-100/65">
                      <span>{office.hours}</span>
                      {phone && (
                        <a
                          href={telHref(phone)}
                          className="cursor-pointer font-mono text-emerald-100/85 transition-colors hover:text-brand-gold"
                        >
                          {phone}
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </Reveal>
        )}

        {(b.accreditations?.length ?? 0) > 0 && (
          <ul
            aria-label="Registration and accreditation"
            className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/12 py-6 text-xs text-emerald-100/75"
          >
            {b.accreditations.map((item) => (
              <li key={item.name + item.reference}>
                {item.name}
                {item.reference && ` · ${item.reference}`}
              </li>
            ))}
          </ul>
        )}

        {/* Bottom Legal & Colophon Bar */}
        <Reveal
          y={12}
          delay={0.08}
          className="flex flex-col gap-4 border-t border-white/12 pt-8 text-xs text-emerald-100/65 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            © <CopyrightYear /> {b.name}. All rights reserved.
          </p>
          <nav
            aria-label="Legal and staff links"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <Link
              href="/privacy"
              className="cursor-pointer transition-colors duration-200 hover:text-[#f5f1e8] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="cursor-pointer transition-colors duration-200 hover:text-[#f5f1e8] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/login"
              className="cursor-pointer text-emerald-100/55 transition-colors duration-200 hover:text-brand-gold focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
            >
              Staff login
            </Link>
          </nav>
        </Reveal>
      </div>
    </footer>
  )
}

function FooterNavColumn({
  title,
  links,
  className = "",
}: {
  title: string
  links: { href: string; label: string }[]
  className?: string
}) {
  return (
    <nav aria-label={title} className={className}>
      <h3 className="font-mono text-[11px] font-medium tracking-[0.18em] text-brand-gold uppercase">
        {title}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="inline-flex cursor-pointer items-center border-b border-transparent py-0.5 text-sm text-emerald-100/80 transition-colors duration-200 hover:border-brand-gold/60 hover:text-[#f5f1e8] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Cached so the static shell can include it; refreshes when the cache does. */
async function CopyrightYear() {
  "use cache"
  return new Date().getFullYear()
}
