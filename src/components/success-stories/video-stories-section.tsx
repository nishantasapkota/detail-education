"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Film, Play, X } from "lucide-react"

import { GoldButton } from "@/components/marketing/gold-button"
import { Reveal } from "@/components/motion/reveal"
import { useStaggerReveal } from "@/components/motion/use-stagger-reveal"
import { MediaImage } from "@/components/ui/media-image"
import { formatVideoDuration, getCloudinaryVideoPoster } from "@/lib/cloudinary/video"
import { cn } from "@/lib/utils"
import type { VideoStory } from "@/services/content.service"

const VIDEOS_PER_ROW = 3

/**
 * Section 01 on /success-stories: A single-row 3-up editorial showcase of
 * student success story videos streamed from Cloudinary. When more than 3
 * videos exist, header controls step smoothly through rows of 3 while the
 * cinema lightbox lets viewers play through the entire collection.
 */
export function VideoStoriesSection({ items }: { items: VideoStory[] }) {
  const [rowIndex, setRowIndex] = useState(0)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const totalRows = Math.max(1, Math.ceil(items.length / VIDEOS_PER_ROW))
  const safeRowIndex = Math.min(rowIndex, totalRows - 1)
  const rowStart = safeRowIndex * VIDEOS_PER_ROW
  const visibleItems = items.slice(rowStart, rowStart + VIDEOS_PER_ROW)
  const active = activeIndex !== null ? items[activeIndex] : null

  useStaggerReveal(listRef, safeRowIndex)

  useEffect(() => {
    if (activeIndex === null) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null)
      if (event.key === "ArrowRight" && items.length > 1) {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length))
      }
      if (event.key === "ArrowLeft" && items.length > 1) {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        )
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [activeIndex, items.length])

  return (
    <section
      id="videos"
      aria-labelledby="video-stories-heading"
      className="scroll-mt-20 bg-[#f5f1e8] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Editorial Section Header + Optional Row Stepper */}
        <Reveal y={20} className="flex flex-col justify-between gap-6 border-b border-brand-forest/12 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-amber-800 uppercase">
              <span aria-hidden className="h-px w-8 bg-brand-gold" />
              01 · Student Video Stories
            </p>
            <h2
              id="video-stories-heading"
              className="mt-4 font-serif text-3xl leading-[1.08] tracking-tight text-brand-forest sm:text-4xl lg:text-[2.75rem]"
            >
              Hear the journey in their own words.
            </h2>
          </div>

          <div className="flex flex-col gap-4 lg:items-end">
            <p className="max-w-md text-sm leading-relaxed text-brand-muted sm:text-base lg:text-right">
              Unscripted reflections from Nepali students on choosing a university,
              preparing their visa file, and arriving on campus abroad.
            </p>

            {totalRows > 1 && (
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tracking-[0.14em] text-brand-muted tabular-nums">
                  {String(rowStart + 1).padStart(2, "0")}–
                  {String(Math.min(rowStart + VIDEOS_PER_ROW, items.length)).padStart(
                    2,
                    "0"
                  )}{" "}
                  / {String(items.length).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRowIndex((prev) => (prev - 1 + totalRows) % totalRows)
                    }
                    aria-label="Previous video stories"
                    className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-brand-forest/15 bg-[#fdfbf7] text-brand-forest transition-colors duration-200 hover:border-brand-gold hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    <ChevronLeft aria-hidden className="size-4.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRowIndex((prev) => (prev + 1) % totalRows)}
                    aria-label="Next video stories"
                    className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-brand-forest/15 bg-[#fdfbf7] text-brand-forest transition-colors duration-200 hover:border-brand-gold hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    <ChevronRight aria-hidden className="size-4.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>

        {items.length === 0 ? (
          <div className="mt-10 grid items-center gap-8 rounded-3xl border border-brand-forest/12 bg-[#fdfbf7] p-8 sm:p-12 lg:grid-cols-12">
            <div className="flex aspect-video items-center justify-center rounded-2xl bg-brand-forest text-brand-gold lg:col-span-5">
              <div className="text-center">
                <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-brand-gold/40 bg-brand-gold/10">
                  <Film aria-hidden className="size-7" />
                </span>
                <p className="mt-4 font-mono text-[11px] tracking-[0.18em] text-emerald-100/75 uppercase">
                  Student Films · Cloudinary
                </p>
              </div>
            </div>
            <div className="lg:col-span-7">
              <h3 className="font-serif text-2xl text-brand-forest sm:text-3xl">
                Student video stories are on the way.
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-muted sm:text-base">
                We are adding recorded interviews with recent graduates and visa holders.
                Upload student videos in the Media Library or Video Stories CMS to publish
                them here immediately.
              </p>
              <div className="mt-6">
                <GoldButton href="/#consultation" size="sm">
                  Book free counselling
                </GoldButton>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Strictly 3-in-a-row Full-Bleed Portrait Cinema Cards */}
            <ul ref={listRef} className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
              {visibleItems.map((story, idx) => {
                const globalIndex = rowStart + idx
                const poster = story.thumbnail || getCloudinaryVideoPoster(story.video)
                const duration = formatVideoDuration(story.duration)
                const meta = [story.university, story.intake].filter(Boolean).join(" · ")

                return (
                  <li key={story.id}>
                    <button
                      type="button"
                      onClick={() => setActiveIndex(globalIndex)}
                      aria-label={`Play video story: ${story.title}`}
                      className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl bg-brand-forest text-left shadow-[0_24px_60px_-34px_rgb(13_39_31/0.48)] ring-1 ring-brand-forest/15 transition-all duration-300 hover:shadow-[0_32px_75px_-30px_rgb(13_39_31/0.58)] hover:ring-brand-gold/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                    >
                      {poster ? (
                        <MediaImage
                          src={poster}
                          alt={story.title}
                          fill
                          sizes="(min-width: 768px) 31vw, 94vw"
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                      ) : (
                        <video
                          src={story.video}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      )}

                      {/* Top & Bottom Scrims for Reliable High Contrast */}
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent"
                      />
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-brand-forest-dark/95 via-brand-forest/65 via-55% to-transparent"
                      />

                      {/* Top Badges */}
                      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
                        {story.country ? (
                          <span className="rounded-full border border-white/20 bg-brand-forest/75 px-3 py-1 text-[10px] font-semibold tracking-[0.15em] text-[#f5f1e8] uppercase backdrop-blur-md">
                            {story.country}
                          </span>
                        ) : (
                          <span className="rounded-full border border-white/20 bg-brand-forest/75 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-brand-gold uppercase backdrop-blur-md">
                            {String(globalIndex + 1).padStart(2, "0")} · Story
                          </span>
                        )}

                        {duration && (
                          <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                            {duration}
                          </span>
                        )}
                      </div>

                      {/* Centered Frosted Brass Play Medallion */}
                      <span
                        aria-hidden
                        className="absolute inset-0 z-10 flex items-center justify-center pb-14"
                      >
                        <span className="flex size-16 items-center justify-center rounded-full border border-white/30 bg-brand-forest/75 text-brand-gold shadow-2xl backdrop-blur-md transition-colors duration-200 group-hover:border-brand-gold group-hover:bg-brand-gold group-hover:text-brand-forest">
                          <Play className="ml-0.5 size-6 fill-current" />
                        </span>
                      </span>

                      {/* Bottom Story Caption */}
                      <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6">
                        <h3 className="font-serif text-xl leading-snug tracking-tight text-white sm:text-2xl">
                          {story.title}
                        </h3>
                        {story.summary && (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-emerald-100/80">
                            {story.summary}
                          </p>
                        )}
                        <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/15 pt-3.5 text-xs">
                          <div className="min-w-0">
                            <span className="block truncate font-semibold text-white">
                              {story.studentName}
                            </span>
                            {meta && (
                              <span className="mt-0.5 block truncate text-[11px] text-emerald-100/75">
                                {meta}
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 font-mono text-[10px] font-semibold tracking-[0.16em] text-brand-gold uppercase">
                            Watch
                          </span>
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>

            {/* Row Dots when more than 3 videos exist */}
            {totalRows > 1 && (
              <div
                aria-label="Video story rows"
                className="mt-7 flex items-center justify-center gap-2"
              >
                {Array.from({ length: totalRows }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setRowIndex(index)}
                    aria-label={`Show video row ${index + 1}`}
                    aria-current={safeRowIndex === index ? "true" : undefined}
                    className={cn(
                      "h-2 cursor-pointer rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold",
                      safeRowIndex === index
                        ? "w-8 bg-brand-forest"
                        : "w-2 bg-brand-forest/25 hover:bg-brand-forest/50"
                    )}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Cinema Video Lightbox Modal */}
      {active && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Playing video: ${active.title}`}
          className="fixed inset-0 z-50 flex flex-col bg-[#06130f]/95 text-[#f5f1e8] backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3.5 sm:px-8">
            <div className="min-w-0">
              <p className="font-mono text-[11px] tracking-[0.16em] text-brand-gold uppercase">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")} · Student Story
              </p>
              <h3 className="truncate font-serif text-lg text-white sm:text-xl">
                {active.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close video player"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-brand-gold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-brand-gold"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center px-4 py-6 sm:px-14"
            onClick={(event) => {
              if (event.target === event.currentTarget) setActiveIndex(null)
            }}
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + items.length) % items.length)
                }
                aria-label="Previous video story"
                className="absolute left-3 z-10 hidden size-12 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:border-brand-gold hover:bg-brand-forest sm:flex"
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>
            )}

            <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-white/12 bg-black shadow-2xl">
              <video
                key={active.id}
                src={active.video}
                poster={
                  active.thumbnail || getCloudinaryVideoPoster(active.video) || undefined
                }
                controls
                autoPlay
                playsInline
                className="max-h-[72vh] w-full bg-black object-contain"
              />
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
                aria-label="Next video story"
                className="absolute right-3 z-10 hidden size-12 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:border-brand-gold hover:bg-brand-forest sm:flex"
              >
                <ChevronRight aria-hidden className="size-5" />
              </button>
            )}
          </div>

          <div className="border-t border-white/10 px-4 py-4 sm:px-8">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-semibold text-white">{active.studentName}</p>
                <p className="text-xs text-emerald-100/75">
                  {[active.country, active.university, active.intake]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              {items.length > 1 && (
                <div className="flex items-center gap-2 sm:hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex - 1 + items.length) % items.length)
                    }
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-full border border-white/15 px-3 text-xs text-white"
                  >
                    <ChevronLeft aria-hidden className="size-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-full border border-white/15 px-3 text-xs text-white"
                  >
                    Next <ChevronRight aria-hidden className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
