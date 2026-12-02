import { ArrowRight, CalendarDays, Clock, MapPin, Video } from "lucide-react"
import Link from "next/link"

import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import { cn } from "@/lib/utils"
import type { PublicEvent } from "@/services/content.service"

const TZ = "Asia/Kathmandu"

function formatMonthDay(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return { month: "TBA", day: "—" }
  return {
    month: new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: TZ })
      .format(d)
      .toUpperCase(),
    day: new Intl.DateTimeFormat("en-GB", { day: "2-digit", timeZone: TZ }).format(d),
  }
}

function formatDateTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "Date to be announced"
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  }).format(d)
}

/** Home page section showcasing upcoming seminars, webinars, and university fairs. */
export function EventsSection({ events }: { events: PublicEvent[] }) {
  return (
    <section
      id="events"
      className="scroll-mt-20 border-t border-gray-100 bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <Reveal className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="mb-2 block text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              Events &amp; open days
            </span>
            <h2 className="font-serif text-3xl font-normal tracking-tight text-brand-forest sm:text-4xl lg:text-[42px]">
              Upcoming sessions &amp;{" "}
              <em className="text-brand-gold italic">open days</em>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-base">
              Join our workshops, webinars, and in-office sessions to explore study
              destinations, scholarships, and application timelines firsthand.
            </p>
          </div>
          <Link
            href="/event"
            className="group inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-brand-forest transition-colors hover:text-amber-700"
          >
            View all events
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        {events.length === 0 ? (
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-brand-border bg-brand-cream/65 p-8 sm:p-10 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-forest text-brand-gold shadow-xs">
                  <CalendarDays className="size-5" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-amber-700 uppercase">
                    Next session in preparation
                  </p>
                  <h3 className="mt-1.5 font-serif text-2xl text-brand-forest sm:text-3xl">
                    Seminars, webinars &amp; university fairs announced monthly.
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-muted">
                    Prefer not to wait for the next group session? Book a free 1-on-1
                    counselling conversation with our Kathmandu team anytime.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  href="/online-consultation"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-forest px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-forest-mid"
                >
                  Book free consultation
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href="/event"
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-5 py-2.5 text-xs font-semibold text-brand-forest transition-colors hover:border-brand-gold/60"
                >
                  Events calendar
                </Link>
              </div>
            </div>
          </Reveal>
        ) : (
          <Reveal
            stagger={0.08}
            className={cn(
              "grid gap-6",
              events.length === 1
                ? "grid-cols-1"
                : events.length === 2
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            )}
          >
            {events.map((event) => {
              const badge = formatMonthDay(event.startsAt)
              const isOnlineOnly = !event.location && !!event.meetingUrl

              return (
                <article
                  key={event.slug}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/60 hover:shadow-lg"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-brand-forest">
                    {event.coverImage ? (
                      <MediaImage
                        src={event.coverImage}
                        alt={event.title}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-forest via-brand-forest-mid to-brand-forest-dark">
                        <CalendarDays className="size-10 text-brand-gold/35" />
                      </div>
                    )}

                    {/* Calendar date tile */}
                    <div className="absolute top-3.5 left-3.5 flex min-w-12 flex-col items-center rounded-xl bg-white/95 px-2.5 py-1.5 text-center shadow-sm backdrop-blur-xs">
                      <span className="text-[10px] font-bold tracking-wider text-amber-700 uppercase">
                        {badge.month}
                      </span>
                      <span className="font-serif text-xl leading-none font-semibold text-brand-forest tabular-nums">
                        {badge.day}
                      </span>
                    </div>

                    <span className="absolute top-3.5 right-3.5 rounded-full bg-brand-forest/85 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-brand-gold uppercase backdrop-blur-xs">
                      {event.type}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-serif text-xl leading-snug font-semibold text-brand-forest transition-colors group-hover:text-amber-700">
                        <Link
                          href={`/events/${event.slug}`}
                          className="after:absolute after:inset-0"
                        >
                          {event.title}
                        </Link>
                      </h3>
                      {event.summary && (
                        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-brand-muted">
                          {event.summary}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 space-y-2 border-t border-brand-border pt-4 text-xs text-brand-muted">
                      <p className="flex items-center gap-2">
                        <Clock className="size-3.5 shrink-0 text-amber-700" />
                        <time dateTime={event.startsAt}>
                          {formatDateTime(event.startsAt)}
                        </time>
                      </p>
                      {(event.location || isOnlineOnly) && (
                        <p className="flex items-center gap-2">
                          {isOnlineOnly ? (
                            <Video className="size-3.5 shrink-0 text-amber-700" />
                          ) : (
                            <MapPin className="size-3.5 shrink-0 text-amber-700" />
                          )}
                          <span className="truncate">
                            {event.location || "Online live session"}
                          </span>
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        {event.registrationOpen ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                            <span
                              className="size-1.5 rounded-full bg-emerald-500"
                              aria-hidden="true"
                            />
                            Registration open
                          </span>
                        ) : (
                          <span className="text-[11px] text-gray-400">
                            Details available
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 font-semibold text-brand-forest transition-transform duration-200 group-hover:translate-x-1">
                          Details <ArrowRight className="size-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </Reveal>
        )}
      </div>
    </section>
  )
}
