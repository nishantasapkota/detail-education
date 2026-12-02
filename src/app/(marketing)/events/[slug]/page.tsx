import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CalendarDays, MapPin } from "lucide-react"

import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { RichContent } from "@/components/journal/rich-content"
import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import { getEvent } from "@/services/content.service"

export async function generateMetadata({
  params,
}: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const event = await getEvent(slug)
  return event
    ? { title: event.title, description: event.summary || `Details for ${event.title}.` }
    : { title: "Event not found" }
}

const formatEventDate = (value: string) =>
  new Intl.DateTimeFormat("en-NP", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Kathmandu",
  }).format(new Date(value))

export default async function EventDetailPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params
  const event = await getEvent(slug)
  if (!event) notFound()

  return (
    <>
      <MarketingPageHero
        eyebrow={event.type}
        breadcrumbLabel={`Events / ${event.title}`}
        title={
          <>
            {event.title}
            <em className="text-brand-gold">.</em>
          </>
        }
        description={
          event.summary ||
          "Join Detail for a thoughtful conversation about study abroad planning."
        }
      />
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-12">
          <Reveal y={22} className="lg:col-span-7">
            <article>
              {event.coverImage && (
                <div className="relative mb-9 aspect-[16/9] overflow-hidden rounded-3xl bg-brand-cream">
                  <MediaImage
                    src={event.coverImage}
                    alt={event.title}
                    fill
                    priority
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover"
                  />
                </div>
              )}
              <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                About this session
              </p>
              <h2 className="mt-3 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl">
                A little more about what to expect
              </h2>
              {event.body ? (
                <RichContent className="mt-6 text-[15px] leading-relaxed text-brand-muted">
                  {event.body}
                </RichContent>
              ) : (
                <p className="mt-5 text-sm leading-relaxed text-brand-muted">
                  Contact our team if you’d like to know more about the session or whether
                  it is right for you.
                </p>
              )}
            </article>
          </Reveal>
          <Reveal delay={0.12} y={22} className="lg:col-span-5 lg:mt-2">
            <aside className="h-fit rounded-3xl border border-brand-border bg-brand-cream/70 p-7 sm:p-9">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                Session details
              </p>
              <dl className="mt-5 divide-y divide-brand-forest/10">
                <div className="flex gap-4 py-4">
                  <CalendarDays className="mt-0.5 size-5 shrink-0 text-amber-700" />
                  <div>
                    <dt className="text-xs text-brand-muted">Date and time</dt>
                    <dd className="mt-1 text-sm font-medium text-brand-forest">
                      <time dateTime={event.startsAt}>
                        {formatEventDate(event.startsAt)}
                      </time>
                    </dd>
                  </div>
                </div>
                {event.location && (
                  <div className="flex gap-4 py-4">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-amber-700" />
                    <div>
                      <dt className="text-xs text-brand-muted">Location</dt>
                      <dd className="mt-1 text-sm font-medium text-brand-forest">
                        {event.location}
                      </dd>
                    </div>
                  </div>
                )}
                <div className="py-4">
                  <dt className="text-xs text-brand-muted">Registration</dt>
                  <dd className="mt-1 text-sm font-medium text-brand-forest">
                    {event.registrationOpen
                      ? "Contact us to ask about a place"
                      : "Registration is closed"}
                  </dd>
                </div>
              </dl>
              <Link
                href="/contact"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4"
              >
                {event.registrationOpen
                  ? "Ask about this session"
                  : "Ask us about future sessions"}{" "}
                <span aria-hidden>→</span>
              </Link>
              <Link
                href="/event"
                className="mt-7 block border-t border-brand-forest/10 pt-5 text-xs text-brand-muted hover:text-brand-forest"
              >
                ← All upcoming events
              </Link>
            </aside>
          </Reveal>
        </div>
      </section>
      <PageCta
        title="Not sure where to begin?"
        description="We’re happy to answer a question or help you choose a useful next step."
        action="Contact our team"
        href="/contact"
      />
    </>
  )
}
