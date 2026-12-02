import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import type { AboutContent } from "@/services/content.service"

/**
 * A leadership letter anchored by a large, full-bleed CEO portrait on the left
 * and fine editorial stationery typography on the right.
 */
export function CeoMessage({ content: c }: { content: AboutContent }) {
  const paragraphs = c.ceoMessage
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (paragraphs.length === 0) return null

  const cleanName = c.ceoName.trim().startsWith("[") ? "" : c.ceoName.trim()
  const monogram = (cleanName || "Detail").match(/[A-Za-z]/)?.[0]?.toUpperCase() ?? "D"

  return (
    <section
      aria-labelledby="ceo-message"
      className="relative overflow-hidden bg-[#f5f1e8] py-24 lg:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-forest/15 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-brand-forest/12 bg-[#fdfbf7] shadow-[0_32px_90px_-48px_rgb(13_39_31/0.35)]">
            <div className="grid items-stretch lg:grid-cols-12">
              {/* Big, Full-Bleed CEO Portrait Column */}
              <div className="relative min-h-[440px] overflow-hidden bg-brand-forest sm:min-h-[560px] lg:col-span-5 lg:min-h-[680px]">
                {c.ceoPhoto ? (
                  <>
                    <MediaImage
                      src={c.ceoPhoto}
                      alt={cleanName || "Founder & CEO"}
                      fill
                      sizes="(min-width: 1024px) 44vw, 100vw"
                      className="object-cover object-top"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-brand-forest-dark/90 via-brand-forest/40 to-transparent"
                    />
                  </>
                ) : (
                  <div
                    aria-hidden
                    className="relative flex h-full min-h-[440px] w-full items-center justify-center sm:min-h-[560px] lg:min-h-[680px]"
                  >
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgb(227_157_72/0.2),transparent_60%)]" />
                    <div className="pointer-events-none absolute size-80 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute size-56 rounded-full border border-brand-gold/30" />
                    <span className="font-serif text-[11rem] leading-none text-brand-gold/85 italic select-none sm:text-[13rem]">
                      {monogram}
                    </span>
                  </div>
                )}

                {/* Portrait Overlay Caption */}
                {(cleanName || c.ceoRole) && (
                  <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8">
                    {c.ceoRole && (
                      <span className="inline-block rounded-lg border border-white/15 bg-white/15 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#f5f1e8] uppercase backdrop-blur-md">
                        {c.ceoRole}
                      </span>
                    )}
                    {cleanName && (
                      <p className="mt-2.5 font-serif text-2xl font-medium tracking-tight text-white sm:text-3xl">
                        {cleanName}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Editorial Letter Column */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-forest/10 bg-brand-forest/[0.025] px-7 py-4 sm:px-10 lg:px-14">
                  <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-amber-800 uppercase">
                    <span aria-hidden className="h-px w-7 bg-brand-gold" />
                    04 · A Personal Word
                  </p>
                  <span className="font-mono text-[11px] tracking-[0.16em] text-brand-muted uppercase">
                    From our leadership
                  </span>
                </div>

                <div className="flex-1 px-7 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
                  <div className="max-w-[58ch]">
                    <h2
                      id="ceo-message"
                      className="font-serif text-3xl leading-[1.1] tracking-tight text-brand-forest sm:text-4xl lg:text-[2.5rem]"
                    >
                      {c.ceoHeading}
                    </h2>

                    <div className="mt-8 border-l-2 border-brand-gold/60 pl-6 sm:mt-10 sm:pl-8">
                      {c.ceoGreeting && (
                        <p className="mb-6 font-serif text-xl text-brand-forest italic sm:text-2xl">
                          {c.ceoGreeting}
                        </p>
                      )}
                      <div className="space-y-5 font-serif text-[1.125rem] leading-[1.78] text-brand-charcoal/90 sm:text-[1.1875rem]">
                        {paragraphs.map((p, index) => (
                          <p
                            key={`${index}-${p.slice(0, 24)}`}
                            className={index === 0 ? "text-brand-forest" : undefined}
                          >
                            {p}
                          </p>
                        ))}
                      </div>
                    </div>

                    {(c.ceoSignoff || cleanName || c.ceoRole) && (
                      <footer className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-brand-forest/12 pt-7">
                        <div>
                          {c.ceoSignoff && (
                            <p className="font-serif text-base text-brand-muted italic">
                              {c.ceoSignoff}
                            </p>
                          )}
                          {cleanName && (
                            <p className="mt-2 font-serif text-3xl leading-tight text-brand-forest italic">
                              {cleanName}
                            </p>
                          )}
                          {c.ceoRole && (
                            <p className="mt-1.5 text-xs font-medium tracking-wide text-brand-muted">
                              {c.ceoRole}
                            </p>
                          )}
                        </div>
                        <span
                          aria-hidden
                          className="font-mono text-[10px] tracking-[0.2em] text-brand-muted/70 uppercase"
                        >
                          Detail · Kathmandu
                        </span>
                      </footer>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
