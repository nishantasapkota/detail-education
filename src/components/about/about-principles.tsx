import {
  Compass,
  PenLine,
  ReceiptText,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"
import type { AboutContent } from "@/services/content.service"

const PRINCIPLE_ICONS = [
  UserCheck,
  ReceiptText,
  Users,
  PenLine,
  Compass,
  ShieldCheck,
] as const

/**
 * Architectural hairline-ruled principles showcase set on deep forest green.
 * Replaces generic floating rounded cards with crisp editorial typography,
 * subtle brass accents, and non-shifting hover cues.
 */
export function AboutPrinciples({
  title,
  principles,
}: {
  title: string
  principles: AboutContent["principles"]
}) {
  if (principles.length === 0) return null

  return (
    <section
      aria-labelledby="about-principles-heading"
      className="relative overflow-hidden bg-brand-forest py-24 text-[#f5f1e8] lg:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-2/3 bg-[radial-gradient(ellipse_at_90%_20%,rgb(227_157_72/0.12),transparent_62%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-52 -left-44 size-[32rem] rounded-full border border-white/[0.06]"
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
        <Reveal y={22} className="grid items-end gap-6 pb-12 lg:grid-cols-12 lg:pb-16">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-brand-gold uppercase">
              <span aria-hidden className="h-px w-8 bg-brand-gold/75" />
              03 · The Detail Standard
            </p>
            <h2
              id="about-principles-heading"
              className="mt-5 max-w-xl font-serif text-4xl leading-[1.06] tracking-tight text-[#f5f1e8] sm:text-5xl"
            >
              {title}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-emerald-100/75 sm:text-base lg:col-span-5 lg:justify-self-end lg:text-right">
            The commitments every student and parent can hold us to — from the first
            conversation in Putalisadak to arrival on campus.
          </p>
        </Reveal>

        <Reveal stagger={0.08} className="grid border-t border-white/15 sm:grid-cols-2">
          {principles.map((principle, index) => {
            const Icon = PRINCIPLE_ICONS[index % PRINCIPLE_ICONS.length]
            const isOddLast =
              principles.length % 2 === 1 && index === principles.length - 1
            return (
              <article
                key={principle.title}
                className={cn(
                  "group relative border-b border-white/15 py-10 transition-colors duration-300 hover:bg-white/[0.025] sm:p-10 lg:p-12",
                  index % 2 === 1 && "sm:border-l sm:border-white/15",
                  isOddLast && "sm:col-span-2 sm:border-l-0"
                )}
              >
                {/* Expanding top brass hairline on hover (no layout shift) */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-brand-gold transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none"
                />

                <div className="flex items-center justify-between gap-4">
                  <span className="font-serif text-3xl leading-none font-light text-brand-gold/90 tabular-nums sm:text-4xl">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden
                    className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-brand-gold transition-colors duration-200 group-hover:border-brand-gold/50 group-hover:bg-brand-gold/10"
                  >
                    <Icon className="size-4.5" strokeWidth={1.75} />
                  </span>
                </div>

                <h3 className="mt-7 font-serif text-2xl leading-snug text-[#f5f1e8] sm:text-[1.75rem]">
                  {principle.title}
                </h3>
                <p className="mt-3.5 max-w-[46ch] text-sm leading-relaxed text-emerald-100/80 sm:text-base">
                  {principle.body}
                </p>
              </article>
            )
          })}
        </Reveal>
      </div>
    </section>
  )
}
