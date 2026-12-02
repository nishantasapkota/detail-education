import { BadgeCheck } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import type { Testimonial } from "@/services/content.service"

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "S"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

/**
 * Section 03 on /success-stories: Editorial student & parent testimonials set
 * on deep forest green with a featured lead reflection and responsive grid.
 */
export function TestimonialsShowcase({
  title,
  items,
}: {
  title: string
  items: Testimonial[]
}) {
  if (items.length === 0) return null

  const [lead, ...rest] = items
  const hasIllustrative = items.some((item) => !item.verified)

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-showcase-heading"
      className="relative scroll-mt-20 overflow-hidden bg-brand-forest py-24 text-[#f5f1e8] lg:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-8%] size-[34rem] rounded-full bg-brand-gold/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-52 -left-40 size-[32rem] rounded-full border border-white/[0.06]"
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
        {/* Editorial Header */}
        <Reveal y={20} className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-brand-gold uppercase">
              <span aria-hidden className="h-px w-8 bg-brand-gold/75" />
              03 · Student &amp; Family Testimonials
            </p>
            <h2
              id="testimonials-showcase-heading"
              className="mt-4 font-serif text-3xl leading-[1.08] tracking-tight text-[#f5f1e8] sm:text-4xl lg:text-[2.75rem]"
            >
              {title}
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-emerald-100/75 sm:text-base lg:text-right">
            Honest words from students and parents who planned their degrees and visa
            files with one dedicated counsellor.
          </p>
        </Reveal>

        {/* Lead Featured Reflection */}
        <Reveal className="mt-12">
          <figure className="relative overflow-hidden rounded-3xl border border-white/12 bg-white/[0.045] p-8 sm:p-11 lg:p-14">
            <div aria-hidden className="font-serif text-6xl leading-none text-brand-gold">
              “
            </div>
            <blockquote className="mt-3 max-w-4xl font-serif text-2xl leading-[1.42] text-[#f5f1e8] italic sm:text-3xl lg:text-[2rem]">
              {lead.quote}
            </blockquote>
            <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6">
              <AuthorBadge item={lead} large />
              {lead.verified && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3 py-1 text-[11px] font-medium text-emerald-200">
                  <BadgeCheck aria-hidden className="size-3.5" />
                  Verified student
                </span>
              )}
            </figcaption>
          </figure>
        </Reveal>

        {/* Remaining Reflections Grid */}
        {rest.length > 0 && (
          <Reveal
            stagger={0.07}
            className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {rest.map((item) => (
              <figure
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.035] p-7 transition-colors duration-200 hover:border-brand-gold/45 hover:bg-white/[0.055]"
              >
                <div>
                  <span
                    aria-hidden
                    className="block font-serif text-4xl leading-none text-brand-gold/90"
                  >
                    “
                  </span>
                  <blockquote className="mt-2 font-serif text-lg leading-relaxed text-[#f5f1e8]/95 italic sm:text-[1.1875rem]">
                    {item.quote}
                  </blockquote>
                </div>
                <figcaption className="mt-7 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <AuthorBadge item={item} />
                  {item.verified && (
                    <BadgeCheck
                      aria-label="Verified student"
                      className="size-4 shrink-0 text-emerald-300"
                    />
                  )}
                </figcaption>
              </figure>
            ))}
          </Reveal>
        )}

        {hasIllustrative && (
          <p className="mt-10 text-center text-xs text-emerald-100/55">
            Some reflections shown above are illustrative starter stories until verified
            student testimonials are published in Admin → Testimonials.
          </p>
        )}
      </div>
    </section>
  )
}

function AuthorBadge({ item, large = false }: { item: Testimonial; large?: boolean }) {
  return (
    <div className="flex items-center gap-3.5">
      <div
        className={
          large
            ? "relative size-12 shrink-0 overflow-hidden rounded-full border border-brand-gold/50 bg-brand-forest-mid"
            : "relative size-10 shrink-0 overflow-hidden rounded-full border border-brand-gold/40 bg-brand-forest-mid"
        }
      >
        {item.photo ? (
          <MediaImage
            src={item.photo}
            alt={item.name}
            fill
            sizes="48px"
            className="object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex h-full w-full items-center justify-center font-serif text-sm font-medium text-brand-gold italic"
          >
            {initialsOf(item.name)}
          </span>
        )}
      </div>
      <div>
        <p
          className={
            large ? "font-serif text-xl text-white" : "font-serif text-lg text-white"
          }
        >
          {item.name}
        </p>
        {item.role && <p className="text-xs text-emerald-100/75">{item.role}</p>}
      </div>
    </div>
  )
}
