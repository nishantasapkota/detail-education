import Link from "next/link"

import { MediaImage } from "@/components/ui/media-image"
import { cn } from "@/lib/utils"
import type { DestinationDTO } from "@/types/destination"

/** Staggered heights/offsets from the design, by column (desktop only). */
const COLUMN_LAYOUT = [
  "md:min-h-[560px]",
  "md:min-h-[500px] md:mt-10",
  "md:min-h-[460px] md:mt-20",
]

export function DestinationCard({
  destination: d,
  index,
}: {
  destination: DestinationDTO
  index: number
}) {
  const titleSize = d.featured ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"
  const indexLabel = String(index + 1).padStart(2, "0")

  return (
    <article
      data-card
      className={cn(
        "dest-card group relative flex min-h-[480px] w-[85vw] shrink-0 snap-start flex-col sm:w-[380px] md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-4rem)/3)]",
        COLUMN_LAYOUT[index % 3]
      )}
    >
      <div className="dest-card-inner grid flex-1">
        {/* Front face: photo / placeholder & resting title */}
        <div
          aria-hidden
          className="dest-card-front relative col-start-1 row-start-1 flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/10 bg-stone-900 p-7 text-white shadow-xl"
        >
          {d.image ? (
            <MediaImage
              src={d.image}
              alt={d.imageAlt}
              fill
              sizes="(min-width: 768px) 33vw, 85vw"
              className="dest-card-media object-cover"
            />
          ) : (
            // No photo yet: a branded placeholder instead of a broken image.
            <div className="absolute inset-0 bg-brand-forest">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgb(227_157_72/0.28),transparent_55%)]" />
              <div className="absolute inset-0 [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.07]" />
              <span className="dest-card-media absolute -top-6 -right-4 font-serif text-[11rem] leading-none text-white/[0.06] italic">
                {d.name[0]}
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/35 to-stone-950/15" />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span
                className={cn(
                  "inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px]",
                  d.featured
                    ? "bg-brand-gold font-bold tracking-wider text-brand-forest uppercase shadow-md"
                    : "border border-white/20 bg-stone-900/70 font-medium tracking-wide text-white/95 backdrop-blur-md"
                )}
              >
                {d.badge}
              </span>
              <span className="mt-0.5 font-mono text-[11px] tracking-tight text-white/75">
                {d.coords}
              </span>
            </div>
            <span className="flex size-9 items-center justify-center rounded-full border border-white/20 bg-stone-900/70 font-serif text-xs font-bold backdrop-blur-md">
              {indexLabel}
            </span>
          </div>

          <div className="dest-card-resting relative z-10 mt-auto pt-8">
            <div className="mb-1.5 flex flex-wrap items-center">
              <span className="font-serif text-sm font-medium text-brand-gold italic">
                {d.kicker}
              </span>
              {d.meta && (
                <>
                  <span className="mx-2 text-xs text-white/40">•</span>
                  <span className="text-xs font-medium text-white/80">{d.meta}</span>
                </>
              )}
            </div>
            <p
              className={cn(
                "font-serif font-semibold tracking-tight text-white",
                titleSize
              )}
            >
              {d.name}
            </p>
          </div>
        </div>

        {/* Back face (flipped on hover/focus on pointer devices; visible directly on touch) */}
        <div className="dest-card-back card-shimmer relative col-start-1 row-start-1 flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/10 p-7 text-white shadow-xl group-focus-within:border-brand-gold/40 group-focus-within:shadow-2xl group-hover:border-brand-gold/40 group-hover:shadow-2xl group-hover:shadow-stone-900/30">
          {/* Touch scrim so the front photo remains legible when hover flip isn't available */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/55 to-stone-950/20"
          />

          {/* Solid brand-color backdrop shown on the flipped back face */}
          <div
            aria-hidden
            className="dest-card-back-bg pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-forest-mid via-brand-forest to-brand-forest-dark"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgb(227_157_72/0.24),transparent_55%)]" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span
                className={cn(
                  "inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px]",
                  d.featured
                    ? "bg-brand-gold font-bold tracking-wider text-brand-forest uppercase shadow-md"
                    : "border border-white/20 bg-brand-forest-dark/70 font-medium tracking-wide text-white/95 backdrop-blur-md"
                )}
              >
                {d.badge}
              </span>
              <span className="mt-0.5 font-mono text-[11px] tracking-tight text-emerald-100/75">
                {d.coords}
              </span>
            </div>
            <span className="flex size-9 items-center justify-center rounded-full border border-brand-gold/50 bg-brand-forest-dark/80 font-serif text-xs font-bold backdrop-blur-md">
              {indexLabel}
            </span>
          </div>

          <div className="relative z-10 mt-auto pt-8">
            <div className="mb-2 flex flex-wrap items-center">
              <span className="font-serif text-sm font-medium text-brand-gold italic">
                {d.kicker}
              </span>
              {d.meta && (
                <>
                  <span className="mx-2 text-xs text-white/40">•</span>
                  <span className="text-xs font-medium text-emerald-100/80">
                    {d.meta}
                  </span>
                </>
              )}
            </div>
            <h3
              className={cn(
                "mb-2.5 font-serif font-semibold tracking-tight text-white",
                titleSize
              )}
            >
              {d.name}
            </h3>
            <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-emerald-50/85 sm:text-sm">
              {d.body}
            </p>
            {d.intakes.length > 0 && (
              <p className="mb-4 text-[11px] leading-relaxed text-emerald-100/80">
                <span className="font-semibold text-brand-gold">Intakes</span>
                <span aria-hidden> · </span>
                {d.intakes.join(" · ")}
              </p>
            )}
            <div className="mb-5 flex flex-wrap gap-2">
              {d.chips.map((c) => (
                <span
                  key={c}
                  className="rounded-md border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/95 backdrop-blur-sm"
                >
                  {c}
                </span>
              ))}
            </div>
            <Link
              href={`/destinations/${d.slug}`}
              className="group/btn flex w-full items-center justify-between rounded-full bg-brand-gold px-6 py-3 text-sm font-semibold text-brand-forest shadow-md transition-[background-color,transform,box-shadow] duration-200 hover:bg-brand-gold-hover hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold active:scale-[0.98]"
            >
              {d.cta}
              <span
                aria-hidden
                className="text-base font-bold transition-transform duration-200 group-hover/btn:translate-x-1.5 motion-reduce:transition-none"
              >
                →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
