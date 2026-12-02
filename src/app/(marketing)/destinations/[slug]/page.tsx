import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { RichContent } from "@/components/journal/rich-content"
import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import { getAllDestinations } from "@/services/destination.service"

export async function generateMetadata({
  params,
}: PageProps<"/destinations/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const destination = (await getAllDestinations()).find((item) => item.slug === slug)
  return destination
    ? {
        title: destination.seoTitle || `Study in ${destination.name}`,
        description: destination.seoDescription || destination.body,
        openGraph: destination.image ? { images: [destination.image] } : undefined,
      }
    : { title: "Destination not found" }
}

export default async function DestinationPage({
  params,
}: PageProps<"/destinations/[slug]">) {
  const { slug } = await params
  const destination = (await getAllDestinations()).find((item) => item.slug === slug)
  if (!destination) notFound()

  return (
    <>
      <MarketingPageHero
        eyebrow={destination.kicker || "Study destination"}
        breadcrumbLabel={`Destinations / ${destination.name}`}
        title={
          <>
            Study in <em className="text-brand-gold">{destination.name}.</em>
          </>
        }
        description={destination.body}
      />
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-12">
          <Reveal stagger={0.09} y={22} className="lg:col-span-7">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-brand-forest">
              {destination.image ? (
                <MediaImage
                  src={destination.image}
                  alt={destination.imageAlt || `Study in ${destination.name}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <div
                  aria-hidden
                  className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_70%_25%,rgb(227_157_72/0.25),transparent_55%)]"
                >
                  <span className="font-serif text-[14rem] leading-none text-white/10">
                    {destination.name[0]}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/75 via-transparent to-transparent" />
              <div className="absolute inset-x-6 bottom-6 text-white sm:inset-x-8 sm:bottom-8">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                  {destination.badge}
                </p>
                {destination.meta && (
                  <p className="mt-2 font-serif text-2xl">{destination.meta}</p>
                )}
              </div>
            </div>

            {destination.chips.length > 0 && (
              <div className="mt-7 flex flex-wrap gap-2">
                {destination.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-brand-border bg-brand-cream px-4 py-2 text-xs font-medium text-brand-forest"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}

            <article className="mt-10">
              {destination.details ? (
                <RichContent className="max-w-[68ch] text-[17px] leading-[1.82] text-brand-charcoal/90 [&_h2]:text-brand-forest [&_h3]:text-brand-forest [&_strong]:text-brand-forest">
                  {destination.details}
                </RichContent>
              ) : (
                <>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                    {destination.kicker}
                  </p>
                  <h2 className="mt-3 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl">
                    A pathway shaped around you
                  </h2>
                  <p className="mt-5 max-w-2xl leading-relaxed text-brand-muted">
                    We help you compare the options and understand the steps involved,
                    from choosing a programme to preparing your application and visa file.
                  </p>
                </>
              )}
            </article>
          </Reveal>

          <aside className="h-fit lg:sticky lg:top-28 lg:col-span-5 lg:mt-2">
            <Reveal delay={0.12} y={22} className="rounded-3xl border border-brand-border bg-brand-cream/70 p-7 sm:p-9">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                Plan the timing
              </p>
              <h2 className="mt-3 font-serif text-2xl text-brand-forest">
                Intakes and study options
              </h2>
              {destination.intakes.length > 0 ? (
                <ul className="mt-5 divide-y divide-brand-forest/10">
                  {destination.intakes.map((intake) => (
                    <li key={intake} className="py-3 text-sm text-brand-charcoal">
                      {intake}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-brand-muted">
                  Intake availability depends on your programme and university. We can help
                  you check the next suitable date.
                </p>
              )}
              <p className="mt-6 border-t border-brand-forest/10 pt-5 text-xs leading-relaxed text-brand-muted">
                The details that matter can change by institution and intake. We will help
                you verify requirements for your shortlist.
              </p>
              <Link
                href="/online-consultation"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4 hover:text-amber-800"
              >
                Ask about {destination.name} <span aria-hidden>→</span>
              </Link>
            </Reveal>
          </aside>
        </div>
        <div className="mx-auto mt-10 max-w-7xl px-6 lg:px-12">
          <Link
            href="/destinations"
            className="text-sm font-medium text-brand-muted underline decoration-brand-border underline-offset-4 hover:text-brand-forest"
          >
            ← All destinations
          </Link>
        </div>
      </section>
      <PageCta
        title={`Explore whether ${destination.name} fits your plans.`}
        description="Bring your questions and any information you already have. The first conversation is free."
        action="Book free counselling"
      />
    </>
  )
}
