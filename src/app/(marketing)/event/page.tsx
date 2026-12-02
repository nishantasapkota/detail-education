import type { Metadata } from "next"
import Link from "next/link"
import { connection } from "next/server"
import { CalendarDays, MapPin } from "lucide-react"

import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import { getEvents } from "@/services/content.service"

export const metadata: Metadata = {
  title: "Events and open days",
  description:
    "See upcoming study abroad information sessions, workshops and open days from Detail.",
}

const formatEventDate = (value: string) =>
  new Intl.DateTimeFormat("en-NP", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Kathmandu",
  }).format(new Date(value))

export default async function EventsPage() {
  const allEvents = await getEvents()
  await connection()
  const now = Date.now()
  const events = allEvents.filter((event) => {
    const finish = event.endsAt
      ? new Date(event.endsAt).getTime()
      : new Date(event.startsAt).getTime()
    return finish >= now
  })

  return (
    <>
      <MarketingPageHero
        eyebrow="Events"
        title={
          <>
            Good questions deserve <em className="text-brand-gold">a place to start.</em>
          </>
        }
        description="Join a Detail session to learn about study destinations, application planning and the questions that matter to your family."
      />
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <Reveal y={20} className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              What’s coming up
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl">
              Upcoming sessions
            </h2>
          </Reveal>
          {events.length === 0 ? (
            <Reveal y={20} className="mt-9 rounded-3xl border border-brand-border bg-brand-cream/60 p-8 sm:p-12">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                No dates announced
              </p>
              <h3 className="mt-3 font-serif text-2xl text-brand-forest sm:text-3xl">
                We’re preparing the next session.
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-muted">
                Ask us about upcoming events or book a free conversation in the meantime.
              </p>
              <Link
                href="/online-consultation"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4"
              >
                Talk to a counsellor <span aria-hidden>→</span>
              </Link>
            </Reveal>
          ) : (
            <Reveal stagger={0.09} y={24} className="mt-9 grid gap-6 md:grid-cols-2">
              {events.map((event) => (
                <article
                  key={event.slug}
                  className="group overflow-hidden rounded-3xl border border-brand-border bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg"
                >
                  {event.coverImage && (
                    <div className="relative aspect-[16/8] overflow-hidden bg-brand-cream">
                      <MediaImage
                        src={event.coverImage}
                        alt={event.title}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    </div>
                  )}
                  <div className="p-6 sm:p-8">
                    <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                      {event.type}
                    </p>
                    <h3 className="mt-3 font-serif text-2xl text-brand-forest">
                      <Link
                        href={`/events/${event.slug}`}
                        className="hover:text-amber-800"
                      >
                        {event.title}
                      </Link>
                    </h3>
                    {event.summary && (
                      <p className="mt-3 text-sm leading-relaxed text-brand-muted">
                        {event.summary}
                      </p>
                    )}
                    <div className="mt-6 space-y-3 border-t border-brand-border pt-5 text-xs text-brand-muted">
                      <p className="flex gap-3">
                        <CalendarDays className="size-4 shrink-0 text-amber-700" />
                        <time dateTime={event.startsAt}>
                          {formatEventDate(event.startsAt)}
                        </time>
                      </p>
                      {event.location && (
                        <p className="flex gap-3">
                          <MapPin className="size-4 shrink-0 text-amber-700" />
                          {event.location}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/events/${event.slug}`}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4"
                    >
                      View session details <span aria-hidden>→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </Reveal>
          )}
        </div>
      </section>
      <PageCta
        title="Have a topic you’d like us to cover?"
        description="Tell us what would help you or your family make a confident decision."
        action="Get in touch"
        href="/contact"
      />
    </>
  )
}
