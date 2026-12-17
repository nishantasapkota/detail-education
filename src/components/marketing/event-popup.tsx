"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  Clock,
  ExternalLink,
  MapPin,
  Video,
  X,
} from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { MediaImage } from "@/components/ui/media-image"
import type { EventPopupData } from "@/services/content.service"

const STORAGE_KEY = "detail-event-popup-dismissed"
const TZ = "Asia/Kathmandu"

function formatMonthDay(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return {
    month: new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: TZ })
      .format(d)
      .toUpperCase(),
    day: new Intl.DateTimeFormat("en-GB", { day: "2-digit", timeZone: TZ }).format(d),
  }
}

function formatDateTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  }).format(d)
}

function isDismissed(signature: string): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === signature
  } catch {
    return false
  }
}

function markDismissed(signature: string) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, signature)
  } catch {
    // Ignore storage failures in restricted browsing modes
  }
}

/**
 * Dismissible homepage event popup controlled from Admin → Settings → Site settings.
 * Automatically promotes the featured/next upcoming event or custom poster/copy.
 */
export function EventPopup({ popup }: { popup: EventPopupData }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (isDismissed(popup.signature)) return
    const delayMs = Math.max(0, popup.delaySeconds) * 1000
    const timer = window.setTimeout(() => {
      if (!isDismissed(popup.signature)) setOpen(true)
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [popup.signature, popup.delaySeconds])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) markDismissed(popup.signature)
  }

  const handleDismiss = () => {
    setOpen(false)
    markDismissed(popup.signature)
  }

  const dateTile = popup.startsAt ? formatMonthDay(popup.startsAt) : null
  const formattedTime = popup.startsAt ? formatDateTime(popup.startsAt) : null
  const hasScheduleLine = Boolean(popup.dateLabel || formattedTime)
  const hasVenueLine = Boolean(popup.location || popup.isOnlineOnly)
  const isPosterOnly = Boolean(
    popup.image && !popup.title && !popup.description && !hasScheduleLine && !hasVenueLine
  )

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        data-lenis-prevent
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-3xl border border-brand-forest/15 bg-brand-cream p-0 text-brand-charcoal [color-scheme:light] shadow-2xl ring-0 sm:max-w-lg"
      >
        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* Close button with >=40px hit target and strong contrast */}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close event announcement"
            className="absolute top-3.5 right-3.5 z-20 flex size-10 cursor-pointer items-center justify-center rounded-full bg-brand-forest/85 text-white shadow-md ring-1 ring-white/25 backdrop-blur-xs transition-colors duration-200 hover:bg-brand-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold active:scale-95 motion-reduce:transition-none"
          >
            <X aria-hidden="true" className="size-4.5" />
          </button>

          {popup.image ? (
            <div
              className={
                isPosterOnly
                  ? "relative aspect-[4/3] w-full overflow-hidden bg-brand-forest-dark sm:aspect-[16/10]"
                  : "relative aspect-[16/9] w-full overflow-hidden bg-brand-forest"
              }
            >
              <MediaImage
                src={popup.image}
                alt={popup.title || popup.badge || "Event announcement"}
                fill
                sizes="(min-width: 640px) 512px, calc(100vw - 2rem)"
                className={isPosterOnly ? "object-contain" : "object-cover"}
              />
              {!isPosterOnly && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-forest-dark/70 via-brand-forest-dark/15 to-black/25"
                />
              )}

              {dateTile && (
                <div className="absolute top-3.5 left-3.5 flex min-w-12 flex-col items-center rounded-xl bg-white/95 px-2.5 py-1.5 text-center shadow-sm backdrop-blur-xs">
                  <span className="text-[10px] font-bold tracking-wider text-amber-700 uppercase">
                    {dateTile.month}
                  </span>
                  <span className="font-serif text-xl leading-none font-semibold text-brand-forest tabular-nums">
                    {dateTile.day}
                  </span>
                </div>
              )}

              {popup.badge && !isPosterOnly && (
                <span className="absolute bottom-3.5 left-4 inline-flex items-center gap-1.5 rounded-full bg-brand-forest/90 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-brand-gold uppercase ring-1 ring-white/15 backdrop-blur-xs">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-brand-gold"
                  />
                  {popup.badge}
                </span>
              )}
            </div>
          ) : (
            <div className="relative overflow-hidden bg-brand-forest px-6 pt-7 pb-6 text-white sm:px-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgb(227_157_72/0.22)_0%,transparent_60%)]"
              />
              <div className="relative flex items-start gap-4 pr-11">
                {dateTile ? (
                  <div className="flex min-w-14 shrink-0 flex-col items-center rounded-2xl bg-white/95 px-3 py-2 text-center shadow-sm">
                    <span className="text-[10px] font-bold tracking-wider text-amber-700 uppercase">
                      {dateTile.month}
                    </span>
                    <span className="mt-0.5 font-serif text-2xl leading-none font-semibold text-brand-forest tabular-nums">
                      {dateTile.day}
                    </span>
                  </div>
                ) : (
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-brand-gold ring-1 ring-white/15">
                    <CalendarDays aria-hidden="true" className="size-5" />
                  </span>
                )}
                <div className="min-w-0">
                  {popup.badge && (
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                      {popup.badge}
                    </p>
                  )}
                  <DialogHeader className="mt-1.5 gap-0 text-left">
                    <DialogTitle className="font-serif text-2xl leading-snug font-medium tracking-tight text-white sm:text-[26px]">
                      {popup.title || "Upcoming Event"}
                    </DialogTitle>
                  </DialogHeader>
                </div>
              </div>
            </div>
          )}

          {/* Content & Actions */}
          <div className="px-6 py-5 sm:px-7 sm:py-6">
            {isPosterOnly ? (
              <DialogHeader className="sr-only">
                <DialogTitle>{popup.badge || "Event announcement"}</DialogTitle>
                <DialogDescription>
                  Promotional event announcement from Detail Education Consultancy.
                </DialogDescription>
              </DialogHeader>
            ) : popup.image ? (
              <DialogHeader className="gap-2 text-left">
                <DialogTitle className="font-serif text-2xl leading-snug font-medium tracking-tight text-brand-forest sm:text-[26px]">
                  {popup.title || popup.badge}
                </DialogTitle>
                {popup.description ? (
                  <DialogDescription className="text-sm leading-relaxed text-brand-muted">
                    {popup.description}
                  </DialogDescription>
                ) : (
                  <DialogDescription className="sr-only">
                    Event announcement details from Detail Education Consultancy.
                  </DialogDescription>
                )}
              </DialogHeader>
            ) : popup.description ? (
              <DialogDescription className="text-sm leading-relaxed text-brand-muted">
                {popup.description}
              </DialogDescription>
            ) : (
              <DialogDescription className="sr-only">
                Event announcement details from Detail Education Consultancy.
              </DialogDescription>
            )}

            {(hasScheduleLine || hasVenueLine || popup.registrationOpen !== null) && (
              <div className="mt-4 space-y-2 rounded-2xl border border-brand-border bg-white px-4 py-3.5 text-xs text-brand-muted">
                {popup.dateLabel ? (
                  <p className="flex items-center gap-2.5 font-medium text-brand-forest">
                    <CalendarDays
                      aria-hidden="true"
                      className="size-4 shrink-0 text-amber-700"
                    />
                    <span>{popup.dateLabel}</span>
                  </p>
                ) : (
                  formattedTime && (
                    <p className="flex items-center gap-2.5 font-medium text-brand-forest">
                      <Clock
                        aria-hidden="true"
                        className="size-4 shrink-0 text-amber-700"
                      />
                      <time dateTime={popup.startsAt ?? undefined}>{formattedTime}</time>
                    </p>
                  )
                )}

                {hasVenueLine && (
                  <p className="flex items-center gap-2.5">
                    {popup.isOnlineOnly ? (
                      <Video
                        aria-hidden="true"
                        className="size-4 shrink-0 text-amber-700"
                      />
                    ) : (
                      <MapPin
                        aria-hidden="true"
                        className="size-4 shrink-0 text-amber-700"
                      />
                    )}
                    <span className="truncate">
                      {popup.location || "Online live session"}
                    </span>
                  </p>
                )}

                {popup.registrationOpen && (
                  <p className="flex items-center gap-2 pt-0.5 text-[11px] font-medium text-emerald-700">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-emerald-500"
                    />
                    Registration open · Free entry
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              {popup.ctaExternal ? (
                <a
                  href={popup.ctaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleDismiss}
                  className="btn-sheen inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gold px-6 py-2.5 text-sm font-semibold text-brand-forest shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-gold-hover hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest active:scale-[0.98] motion-reduce:transition-none"
                >
                  {popup.ctaLabel}
                  <ExternalLink aria-hidden="true" className="size-4" />
                </a>
              ) : (
                <Link
                  href={popup.ctaHref}
                  onClick={handleDismiss}
                  className="btn-sheen inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-gold px-6 py-2.5 text-sm font-semibold text-brand-forest shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-gold-hover hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest active:scale-[0.98] motion-reduce:transition-none"
                >
                  {popup.ctaLabel}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              )}

              <button
                type="button"
                onClick={handleDismiss}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-brand-border bg-white px-5 py-2.5 text-xs font-semibold text-brand-muted transition-colors duration-200 hover:border-brand-forest/25 hover:text-brand-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest active:scale-[0.98] motion-reduce:transition-none"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
