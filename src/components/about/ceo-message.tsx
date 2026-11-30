import { MediaImage } from "@/components/ui/media-image"
import type { AboutContent } from "@/services/content.service"

/** A leadership letter, presented as a quiet editorial spread. */
export function CeoMessage({ content: c }: { content: AboutContent }) {
  const paragraphs = c.ceoMessage
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (paragraphs.length === 0) return null

  const initial = c.ceoName.match(/[A-Za-z]/)?.[0] ?? "D"

  return (
    <section aria-labelledby="ceo-message" className="bg-brand-mint px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl lg:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="inline-flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-brand-muted uppercase">
            <span className="h-px w-8 bg-brand-gold" />A personal note
          </p>
          <span className="rounded-full border border-brand-forest/10 bg-white/60 px-4 py-2 text-[10px] font-semibold tracking-[0.14em] text-brand-muted uppercase">
            From our leadership
          </span>
        </div>

        <div className="grid overflow-hidden rounded-[30px] border border-brand-forest/10 bg-brand-cream shadow-[0_28px_90px_-48px_rgb(13_39_31/0.34)] lg:grid-cols-12">
          <div className="relative min-h-[400px] overflow-hidden bg-brand-forest sm:min-h-[500px] lg:col-span-4 lg:min-h-[650px]">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-16 -right-20 size-72 rounded-full border border-brand-gold/20"
            />
            {c.ceoPhoto ? (
              <MediaImage
                src={c.ceoPhoto}
                alt={c.ceoName}
                fill
                sizes="(min-width: 1024px) 420px, 100vw"
                className="object-cover"
              />
            ) : (
              <span
                aria-hidden
                className="absolute inset-0 flex items-center justify-center font-serif text-[min(58vw,22rem)] leading-none text-white/[0.08] italic select-none"
              >
                {initial}
              </span>
            )}
          </div>

          <div className="px-7 py-9 sm:px-10 sm:py-12 lg:col-span-8 lg:px-14 lg:py-16">
            <h2
              id="ceo-message"
              className="max-w-xl font-serif text-3xl leading-tight tracking-tight text-brand-forest sm:text-4xl"
            >
              {c.ceoHeading}
            </h2>
            <div className="mt-8 max-w-[62ch] font-serif text-[1.125rem] leading-[1.75] text-brand-charcoal/85 sm:mt-10 sm:text-xl">
              {c.ceoGreeting && (
                <p className="mb-6 text-brand-forest italic">{c.ceoGreeting}</p>
              )}
              <div className="space-y-6">
                {paragraphs.map((p) => (
                  <p key={p.slice(0, 40)}>{p}</p>
                ))}
              </div>
              {(c.ceoSignoff || c.ceoName) && (
                <div className="mt-10 border-t border-brand-forest/15 pt-7">
                  {c.ceoSignoff && (
                    <p className="text-base text-brand-muted">{c.ceoSignoff}</p>
                  )}
                  {c.ceoName && (
                    <p className="mt-2 font-serif text-3xl leading-tight text-brand-forest italic">
                      {c.ceoName}
                    </p>
                  )}
                  {c.ceoRole && (
                    <p className="mt-2 font-sans text-xs text-brand-muted">{c.ceoRole}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
