import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react"

import { GoldButton } from "@/components/marketing/gold-button"
import { WhatsAppIcon } from "@/components/marketing/whatsapp-icon"
import { Reveal } from "@/components/motion/reveal"
import type { AboutContent, BusinessContent } from "@/services/content.service"

/**
 * Closing studio invitation framed on warm stone, housing a deep-forest
 * architectural contact spread plus a clean branch directory strip.
 */
export function AboutVisit({
  content: c,
  business,
}: {
  content: AboutContent
  business: BusinessContent
}) {
  const branches = business.branches ?? []

  return (
    <section
      aria-labelledby="about-visit-heading"
      className="bg-[#f5f1e8] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-brand-forest text-[#f5f1e8] shadow-[0_32px_90px_-48px_rgb(13_39_31/0.5)]">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-32 right-0 size-[28rem] rounded-full bg-brand-gold/12 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-44 -left-32 size-[26rem] rounded-full border border-white/[0.07]"
            />

            <div className="relative grid lg:grid-cols-12">
              {/* Left: Invitation & Primary Actions */}
              <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-7 lg:p-14">
                <div>
                  <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-brand-gold uppercase">
                    <span aria-hidden className="h-px w-8 bg-brand-gold/75" />
                    06 · Visit Our Office
                  </p>
                  <h2
                    id="about-visit-heading"
                    className="mt-5 max-w-xl font-serif text-4xl leading-[1.05] tracking-tight text-[#f5f1e8] sm:text-5xl"
                  >
                    {c.visitTitle}
                  </h2>
                  <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-emerald-100/80 sm:text-lg">
                    {c.visitText}
                  </p>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <GoldButton href="/#consultation">{c.visitCta}</GoldButton>
                  <a
                    href={business.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border border-white/25 px-6 text-sm font-medium text-[#f5f1e8] transition-colors duration-200 hover:border-brand-gold/70 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    <WhatsAppIcon className="size-4 text-brand-gold" />
                    Message on WhatsApp
                  </a>
                </div>
              </div>

              {/* Right: Structured Hairline Contact Ledger */}
              <dl className="divide-y divide-white/12 border-t border-white/12 bg-white/[0.03] lg:col-span-5 lg:border-t-0 lg:border-l">
                <ContactRow icon={MapPin} label="Office">
                  <span className="block">{business.address}</span>
                  {business.mapUrl && (
                    <a
                      href={business.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-brand-gold underline decoration-brand-gold/40 underline-offset-4 transition-colors hover:text-[#f5f1e8] hover:decoration-brand-gold"
                    >
                      Open in Google Maps
                      <ArrowUpRight aria-hidden className="size-3.5" />
                    </a>
                  )}
                </ContactRow>

                <ContactRow icon={Clock} label="Opening hours">
                  {business.hours}
                </ContactRow>

                {business.phone && (
                  <ContactRow icon={Phone} label="Phone">
                    <a
                      href={`tel:${business.phone}`}
                      className="cursor-pointer transition-colors hover:text-brand-gold"
                    >
                      {business.phone}
                    </a>
                  </ContactRow>
                )}

                {business.email && (
                  <ContactRow icon={Mail} label="Email">
                    <a
                      href={`mailto:${business.email}`}
                      className="cursor-pointer break-all transition-colors hover:text-brand-gold"
                    >
                      {business.email}
                    </a>
                  </ContactRow>
                )}
              </dl>
            </div>
          </div>
        </Reveal>

        {branches.length > 0 && (
          <div className="mt-10 border-t border-brand-forest/12 pt-8">
            <Reveal y={16} className="flex flex-wrap items-center justify-between gap-2 pb-6">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-muted uppercase">
                Across Nepal · Branch Locations
              </p>
              <span className="font-mono text-[11px] text-brand-muted">
                {String(branches.length).padStart(2, "0")} offices
              </span>
            </Reveal>
            <Reveal stagger={0.08} y={22} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {branches.map((branch) => (
                <article
                  key={branch.name}
                  className="flex flex-col justify-between rounded-2xl border border-brand-forest/10 bg-[#fdfbf7] p-5 transition-colors duration-200 hover:border-brand-gold/50"
                >
                  <div>
                    <h3 className="font-serif text-xl text-brand-forest">
                      {branch.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
                      {branch.address}
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-brand-muted/85">
                      {branch.hours}
                    </p>
                  </div>
                  {branch.mapUrl && (
                    <a
                      href={branch.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand-forest transition-colors hover:text-amber-800 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                    >
                      Directions in Google Maps
                      <ArrowUpRight aria-hidden className="size-3.5" />
                    </a>
                  )}
                </article>
              ))}
            </Reveal>
          </div>
        )}
      </div>
    </section>
  )
}

function ContactRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-4 px-7 py-6 sm:px-9">
      <span
        aria-hidden
        className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-brand-gold"
      >
        <Icon className="size-4" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-[10px] font-semibold tracking-[0.18em] text-emerald-100/60 uppercase">
          {label}
        </dt>
        <dd className="mt-1.5 text-sm leading-relaxed text-[#f5f1e8] sm:text-base">
          {children}
        </dd>
      </div>
    </div>
  )
}
