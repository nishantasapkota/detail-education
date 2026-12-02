"use client"

import { useEffect, useRef, useState } from "react"
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react"

import { DirectoryPagination } from "@/components/marketing/directory-pagination"
import { Reveal } from "@/components/motion/reveal"
import { useStaggerReveal } from "@/components/motion/use-stagger-reveal"
import { MediaImage } from "@/components/ui/media-image"
import { cn } from "@/lib/utils"
import type { ApiResponse } from "@/types/api"
import type { VisaDirectoryPage } from "@/types/visa"

/**
 * Section 02 on /success-stories: Visa Granted image gallery powered by
 * GET /api/visas (server-side country filtering + pagination) with a full
 * Fancybox-style lightbox (zoom, keyboard nav, touch swipe, thumbnail strip).
 */
export function VisaFancyboxGallery({
  title,
  intro,
  initialData,
}: {
  title: string
  intro: string
  initialData: VisaDirectoryPage
}) {
  const [data, setData] = useState(initialData)
  const [country, setCountry] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [requestError, setRequestError] = useState(false)
  const skipInitialRequest = useRef(true)
  const listRef = useRef<HTMLUListElement>(null)
  const listKey = data.items.map((item) => item.id).join(",")
  useStaggerReveal(listRef, listKey, { stagger: 0.05 })

  // Fancybox lightbox state
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const touchStartX = useRef<number | null>(null)

  useEffect(() => {
    if (skipInitialRequest.current) {
      skipInitialRequest.current = false
      return
    }

    const controller = new AbortController()
    const params = new URLSearchParams({ page: String(page) })
    if (country) params.set("country", country)

    setIsLoading(true)
    setRequestError(false)
    setActiveIndex(null)

    void (async () => {
      try {
        const response = await fetch("/api/visas?" + params.toString(), {
          signal: controller.signal,
          cache: "no-store",
        })
        const result = (await response.json()) as ApiResponse<VisaDirectoryPage>
        if (!response.ok || !result.success) {
          throw new Error("Visa gallery could not be loaded")
        }
        setData(result.data)
      } catch {
        if (!controller.signal.aborted) setRequestError(true)
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    })()

    return () => controller.abort()
  }, [country, page])

  const activeItem = activeIndex !== null ? data.items[activeIndex] : null

  const openLightbox = (index: number) => {
    setZoomed(false)
    setActiveIndex(index)
  }

  const goPrev = () => {
    if (data.items.length < 2) return
    setZoomed(false)
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + data.items.length) % data.items.length
    )
  }

  const goNext = () => {
    if (data.items.length < 2) return
    setZoomed(false)
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % data.items.length))
  }

  useEffect(() => {
    if (activeIndex === null) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null)
      if (event.key === "ArrowRight" && data.items.length > 1) {
        setZoomed(false)
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % data.items.length))
      }
      if (event.key === "ArrowLeft" && data.items.length > 1) {
        setZoomed(false)
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + data.items.length) % data.items.length
        )
      }
      if (event.key === "+" || event.key === "=") setZoomed(true)
      if (event.key === "-") setZoomed(false)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [activeIndex, data.items.length])

  return (
    <section
      id="visas"
      aria-labelledby="visa-gallery-heading"
      className="scroll-mt-20 bg-white py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Section Header */}
        <Reveal y={20} className="flex flex-col justify-between gap-6 border-b border-brand-forest/12 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-amber-800 uppercase">
              <span aria-hidden className="h-px w-8 bg-brand-gold" />
              02 · Visa Granted Gallery
            </p>
            <h2
              id="visa-gallery-heading"
              className="mt-4 font-serif text-3xl leading-[1.08] tracking-tight text-brand-forest sm:text-4xl lg:text-[2.75rem]"
            >
              {title}
            </h2>
            {intro && (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-muted sm:text-base">
                {intro}
              </p>
            )}
          </div>

          <p
            aria-live="polite"
            className="font-mono text-xs tracking-[0.14em] text-brand-muted uppercase"
          >
            {isLoading
              ? "Updating gallery…"
              : `${String(data.total).padStart(2, "0")} visa outcome${data.total === 1 ? "" : "s"} · Click any photo to inspect`}
          </p>
        </Reveal>

        {/* API-Backed Country Filter Tabs */}
        {data.countries.length > 1 && (
          <Reveal
            y={14}
            delay={0.08}
            role="tablist"
            aria-label="Filter visa grants by destination country"
            className="mt-7 flex flex-wrap gap-2"
          >
            <FilterPill
              active={country === null}
              label="All destinations"
              count={data.totalAll}
              onClick={() => {
                setCountry(null)
                setPage(1)
              }}
            />
            {data.countries.map((item) => (
              <FilterPill
                key={item.value}
                active={country === item.value}
                label={item.value}
                count={item.count}
                onClick={() => {
                  setCountry(item.value)
                  setPage(1)
                }}
              />
            ))}
          </Reveal>
        )}

        {requestError && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
          >
            Unable to load visa gallery right now. Please try again.
          </div>
        )}

        {data.items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] px-6 py-14 text-center">
            <p className="font-serif text-2xl text-brand-forest">
              Visa grant gallery is being updated.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
              Recent student visa approvals with student consent appear here as they are
              published from Admin → Visa success.
            </p>
          </div>
        ) : (
          <div
            aria-busy={isLoading}
            className={cn("transition-opacity duration-200", isLoading && "opacity-60")}
          >
            <ul ref={listRef} className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {data.items.map((visa, index) => (
                <li key={visa.id}>
                  <button
                    type="button"
                    onClick={() => openLightbox(index)}
                    aria-label={`View visa grant photo for ${visa.name}`}
                    className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl bg-brand-forest text-left shadow-[0_18px_45px_-26px_rgb(13_39_31/0.35)] ring-1 ring-brand-forest/10 transition-all duration-300 hover:shadow-[0_26px_60px_-24px_rgb(13_39_31/0.48)] hover:ring-brand-gold/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    <MediaImage
                      src={visa.photo}
                      alt={`${visa.name}${visa.country ? `, ${visa.country} visa granted` : ", visa granted"}`}
                      fill
                      sizes="(min-width: 1024px) 24vw, (min-width: 768px) 31vw, 47vw"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
                    />

                    {/* Top badges */}
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-emerald-800 uppercase shadow-xs backdrop-blur-sm">
                      <Check aria-hidden className="size-3" strokeWidth={2.8} />
                      Visa granted
                    </span>

                    <span
                      aria-hidden
                      className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full border border-white/20 bg-brand-forest/70 text-white opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                    >
                      <Maximize2 className="size-3.5" />
                    </span>

                    {/* High-contrast caption scrim */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-forest-dark/95 via-brand-forest/55 to-transparent px-4 pt-14 pb-4 text-white">
                      <span className="block font-serif text-lg leading-tight font-medium text-white">
                        {visa.name}
                      </span>
                      <span className="mt-1 block text-[11px] leading-snug text-emerald-100/85">
                        {[visa.country, visa.university, visa.intake]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>

            <DirectoryPagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              itemLabel="visa grants"
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {/* Fancybox Lightbox Overlay */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Visa grant lightbox: ${activeItem.name}`}
          className="fixed inset-0 z-50 flex flex-col bg-[#06130f]/95 text-[#f5f1e8] backdrop-blur-md"
        >
          {/* Top Fancybox Toolbar */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs tracking-[0.16em] text-brand-gold tabular-nums">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(data.items.length).padStart(2, "0")}
              </span>
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-emerald-200 uppercase sm:inline-flex">
                <Check aria-hidden className="size-3" strokeWidth={2.6} />
                Visa granted
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((prev) => !prev)}
                aria-label={zoomed ? "Zoom out" : "Zoom in"}
                aria-pressed={zoomed}
                className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-brand-gold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-brand-gold"
              >
                {zoomed ? (
                  <ZoomOut aria-hidden className="size-4.5" />
                ) : (
                  <ZoomIn aria-hidden className="size-4.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-brand-gold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-brand-gold"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
          </div>

          {/* Center Image Stage (supports click-to-zoom, swipe, backdrop close) */}
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 py-5 sm:px-16"
            onClick={(event) => {
              if (event.target === event.currentTarget) setActiveIndex(null)
            }}
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0]?.clientX ?? null
            }}
            onTouchEnd={(event) => {
              if (touchStartX.current === null) return
              const endX = event.changedTouches[0]?.clientX ?? touchStartX.current
              const delta = endX - touchStartX.current
              touchStartX.current = null
              if (Math.abs(delta) > 48) {
                if (delta < 0) goNext()
                else goPrev()
              }
            }}
          >
            {data.items.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-3 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-brand-gold hover:bg-brand-forest focus-visible:outline-2 focus-visible:outline-brand-gold sm:left-5 sm:size-12"
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setZoomed((prev) => !prev)}
              aria-label={zoomed ? "Reset zoom" : "Zoom into photo"}
              className={cn(
                "relative h-full max-h-[68vh] w-full max-w-3xl overflow-hidden rounded-2xl transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-brand-gold motion-reduce:transition-none",
                zoomed ? "scale-150 cursor-zoom-out" : "scale-100 cursor-zoom-in"
              )}
            >
              <MediaImage
                key={activeItem.id}
                src={activeItem.photo}
                alt={`${activeItem.name}${activeItem.country ? `, ${activeItem.country} visa granted` : ""}`}
                fill
                priority
                sizes="(min-width: 1024px) 768px, 94vw"
                className="object-contain"
              />
            </button>

            {data.items.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-3 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-brand-gold hover:bg-brand-forest focus-visible:outline-2 focus-visible:outline-brand-gold sm:right-5 sm:size-12"
              >
                <ChevronRight aria-hidden className="size-5" />
              </button>
            )}
          </div>

          {/* Caption + Fancybox Thumbnail Strip */}
          <div className="border-t border-white/10 bg-black/30 px-4 py-4 sm:px-6">
            <div className="mx-auto max-w-4xl text-center">
              <p className="font-serif text-xl text-white sm:text-2xl">
                {activeItem.name}
              </p>
              <p className="mt-1 text-xs text-emerald-100/80 sm:text-sm">
                {[activeItem.country, activeItem.university, activeItem.intake]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>

            {data.items.length > 1 && (
              <div
                aria-label="Gallery thumbnails"
                className="mx-auto mt-4 no-scrollbar flex max-w-4xl items-center justify-start gap-2 overflow-x-auto px-1 pb-1 sm:justify-center"
              >
                {data.items.map((thumb, idx) => {
                  const isCurrent = idx === activeIndex
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => openLightbox(idx)}
                      aria-label={`Jump to ${thumb.name}`}
                      aria-current={isCurrent ? "true" : undefined}
                      className={cn(
                        "relative h-14 w-11 shrink-0 cursor-pointer overflow-hidden rounded-lg transition-all duration-200 focus-visible:outline-2 focus-visible:outline-brand-gold",
                        isCurrent
                          ? "opacity-100 ring-2 ring-brand-gold"
                          : "opacity-45 hover:opacity-85"
                      )}
                    >
                      <MediaImage
                        src={thumb.photo}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

function FilterPill({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean
  label: string
  count: number
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold tracking-wide transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold sm:text-sm",
        active
          ? "border-brand-forest bg-brand-forest text-[#f5f1e8]"
          : "border-brand-forest/15 bg-[#fdfbf7] text-brand-forest hover:border-brand-gold hover:bg-white"
      )}
    >
      <span>{label}</span>
      <span
        className={cn(
          "rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
          active ? "bg-white/15 text-brand-gold" : "bg-brand-forest/8 text-brand-muted"
        )}
      >
        {count}
      </span>
    </button>
  )
}
