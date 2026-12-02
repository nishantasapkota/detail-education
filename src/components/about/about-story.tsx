import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import type { AboutContent, TeamMember } from "@/services/content.service"

/**
 * Editorial story spread on crisp white: sticky serif headline and featured
 * advisor quote anchored on the left, unhurried narrative prose on the right.
 */
export function AboutStory({
  content: c,
  featured,
}: {
  content: AboutContent
  featured: TeamMember | undefined
}) {
  const paragraphs = c.storyBody
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  const [leadParagraph, ...bodyParagraphs] = paragraphs

  return (
    <section
      aria-labelledby="about-story-heading"
      className="relative bg-white py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Rail: Headline + Featured Advisor Monolith */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <Reveal stagger={0.1} y={24}>
              <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-amber-800 uppercase">
                <span aria-hidden className="h-px w-8 bg-brand-gold" />
                02 · Why Detail
              </p>
              <h2
                id="about-story-heading"
                className="mt-5 max-w-md font-serif text-4xl leading-[1.06] tracking-tight text-brand-forest sm:text-5xl"
              >
                {c.storyTitle}
              </h2>

              {featured?.quote && (
                <figure className="relative mt-10 overflow-hidden rounded-2xl bg-brand-forest p-7 text-[#f5f1e8] shadow-[0_24px_60px_-36px_rgb(13_39_31/0.55)] sm:p-8">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-brand-gold/15 blur-2xl"
                  />
                  <div
                    aria-hidden
                    className="relative font-serif text-5xl leading-none text-brand-gold"
                  >
                    “
                  </div>
                  <blockquote className="relative mt-2 font-serif text-xl leading-snug text-[#f5f1e8] italic sm:text-2xl">
                    {featured.quote}
                  </blockquote>
                  <figcaption className="relative mt-6 flex items-center justify-between gap-4 border-t border-white/12 pt-4 text-xs text-emerald-100/75">
                    <div>
                      <span className="block font-semibold text-[#f5f1e8]">
                        {featured.name}
                      </span>
                      {featured.title && (
                        <span className="mt-0.5 block text-emerald-100/70">
                          {featured.title}
                        </span>
                      )}
                    </div>
                    {featured.yearsExperience > 0 && (
                      <span className="shrink-0 rounded-full border border-brand-gold/35 bg-brand-gold/10 px-3 py-1 font-mono text-[10px] font-medium tracking-wider text-brand-gold uppercase">
                        {featured.yearsExperience}+ yrs
                      </span>
                    )}
                  </figcaption>
                </figure>
              )}
            </Reveal>
          </div>

          {/* Right Column: Editorial Prose + Studio Practice Strip */}
          <Reveal className="lg:col-span-6 lg:col-start-7">
            <div className="max-w-[60ch]">
              {leadParagraph && (
                <p className="font-serif text-2xl leading-[1.48] tracking-[-0.01em] text-brand-forest sm:text-[1.6875rem]">
                  {leadParagraph}
                </p>
              )}

              {bodyParagraphs.length > 0 && (
                <div className="mt-8 space-y-6 border-t border-brand-forest/12 pt-8 text-base leading-[1.82] text-brand-charcoal/85 sm:text-[1.0625rem]">
                  {bodyParagraphs.map((p, index) => (
                    <p key={`${index}-${p.slice(0, 24)}`}>{p}</p>
                  ))}
                </div>
              )}

              {/* Quiet Practice Anchors */}
              <dl className="mt-12 grid grid-cols-3 gap-6 border-y border-brand-forest/12 py-7">
                <div>
                  <dt className="font-serif text-2xl font-medium text-brand-forest sm:text-3xl">
                    1 : 1
                  </dt>
                  <dd className="mt-1 text-xs leading-snug text-brand-muted">
                    One dedicated counsellor per file
                  </dd>
                </div>
                <div className="border-l border-brand-forest/10 pl-5">
                  <dt className="font-serif text-2xl font-medium text-brand-forest sm:text-3xl">
                    8–10
                  </dt>
                  <dd className="mt-1 text-xs leading-snug text-brand-muted">
                    Students max per test-prep cohort
                  </dd>
                </div>
                <div className="border-l border-brand-forest/10 pl-5">
                  <dt className="font-serif text-2xl font-medium text-brand-forest sm:text-3xl">
                    100%
                  </dt>
                  <dd className="mt-1 text-xs leading-snug text-brand-muted">
                    Transparent costs before you commit
                  </dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Link
                  href="/services"
                  className="group inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-brand-forest transition-colors duration-200 hover:text-amber-800 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold"
                >
                  Explore how our process works
                  <ArrowRight
                    aria-hidden
                    className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
