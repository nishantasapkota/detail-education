"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { DirectoryPagination } from "@/components/marketing/directory-pagination"
import { Reveal } from "@/components/motion/reveal"
import { useStaggerReveal } from "@/components/motion/use-stagger-reveal"
import { MediaImage } from "@/components/ui/media-image"
import type { DestinationDTO, DestinationTab } from "@/types/destination"

const PAGE_SIZE = 9
const INTAKE_ORDER = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]
const INTAKE_ORDER_INDEX = new Map(INTAKE_ORDER.map((month, index) => [month, index]))
const normalizeIntake = (intake: string) =>
  INTAKE_ORDER.find((month) => intake.toLowerCase().includes(month.toLowerCase())) ??
  intake

export function DestinationDirectory({
  destinations,
  tabs,
}: {
  destinations: DestinationDTO[]
  tabs: DestinationTab[]
}) {
  const [category, setCategory] = useState<DestinationTab["id"]>("all")
  const [selectedIntake, setSelectedIntake] = useState("all")
  const [page, setPage] = useState(1)
  const gridRef = useRef<HTMLDivElement>(null)

  const intakeOptions = Array.from(
    new Set(
      destinations.flatMap((destination) => destination.intakes.map(normalizeIntake))
    )
  ).sort((a, b) => {
    const aIndex = INTAKE_ORDER_INDEX.get(a) ?? INTAKE_ORDER.length
    const bIndex = INTAKE_ORDER_INDEX.get(b) ?? INTAKE_ORDER.length
    return aIndex - bIndex || a.localeCompare(b)
  })
  const intakeMatches =
    selectedIntake === "all"
      ? destinations
      : destinations.filter((destination) =>
          destination.intakes.some((intake) => normalizeIntake(intake) === selectedIntake)
        )
  const visibleTabs = tabs
    .map((tab) => {
      if (tab.id === "all") return { ...tab, count: intakeMatches.length }
      const category = tab.id
      return {
        ...tab,
        count: intakeMatches.filter((destination) =>
          destination.categories.includes(category)
        ).length,
      }
    })
    .filter((tab) => tab.count > 0)
  const filteredDestinations =
    category === "all"
      ? intakeMatches
      : intakeMatches.filter((destination) => destination.categories.includes(category))
  const firstIndex = (page - 1) * PAGE_SIZE
  const visibleDestinations = filteredDestinations.slice(
    firstIndex,
    firstIndex + PAGE_SIZE
  )
  const hasFilters = category !== "all" || selectedIntake !== "all"
  const gridKey = visibleDestinations.map((d) => d.slug).join(",")
  useStaggerReveal(gridRef, gridKey)

  return (
    <section id="destination-list" className="bg-brand-cream/60 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <Reveal y={20} className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              Curated destinations
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl">
              Explore your options
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
              Compare study destinations, available intakes and the details that can shape
              your next step.
            </p>
          </div>
        </Reveal>

        {destinations.length === 0 ? (
          <div className="rounded-3xl border border-brand-border bg-white p-8 text-center sm:p-12">
            <h3 className="font-serif text-2xl text-brand-forest">
              Destination guides are being prepared.
            </h3>
            <p className="mt-3 text-sm text-brand-muted">
              Contact us and we’ll help you compare your options.
            </p>
          </div>
        ) : (
          <>
            <Reveal y={18} delay={0.08} className="mb-8 flex flex-col gap-5 rounded-2xl border border-brand-border bg-white p-5 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase">
                  Filter by category
                </p>
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Filter by destination category"
                >
                  {visibleTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={category === tab.id}
                      onClick={() => {
                        setCategory(tab.id)
                        setPage(1)
                      }}
                      className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                        category === tab.id
                          ? "border-brand-forest bg-brand-forest text-white"
                          : "border-brand-border bg-white text-brand-charcoal hover:border-brand-forest"
                      }`}
                    >
                      {tab.label} <span className="opacity-70">({tab.count})</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap items-end gap-4">
                <div>
                  <label
                    htmlFor="destination-intake-filter"
                    className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
                  >
                    Filter by intake
                  </label>
                  <select
                    id="destination-intake-filter"
                    value={selectedIntake}
                    onChange={(event) => {
                      setSelectedIntake(event.currentTarget.value)
                      setCategory("all")
                      setPage(1)
                    }}
                    className="h-10 min-w-44 rounded-full border border-brand-border bg-white px-4 text-xs text-brand-charcoal outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                  >
                    <option value="all">All intakes ({destinations.length})</option>
                    {intakeOptions.map((intake) => (
                      <option key={intake} value={intake}>
                        {intake} (
                        {
                          destinations.filter((destination) =>
                            destination.intakes.some(
                              (item) => normalizeIntake(item) === intake
                            )
                          ).length
                        }
                        )
                      </option>
                    ))}
                  </select>
                </div>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("all")
                      setSelectedIntake("all")
                      setPage(1)
                    }}
                    className="h-10 text-xs font-semibold text-brand-forest underline underline-offset-4"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </Reveal>

            <div
              className="mb-4 flex justify-end text-xs text-brand-muted"
              aria-live="polite"
            >
              {filteredDestinations.length}{" "}
              {filteredDestinations.length === 1 ? "destination" : "destinations"}
            </div>
            {filteredDestinations.length === 0 ? (
              <div className="rounded-3xl border border-brand-border bg-white p-8 text-center">
                <h3 className="font-serif text-2xl text-brand-forest">
                  No destinations match those filters.
                </h3>
                <p className="mt-2 text-sm text-brand-muted">
                  Try another category or intake.
                </p>
              </div>
            ) : (
              <>
                <div
                  ref={gridRef}
                  aria-live="polite"
                  className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {visibleDestinations.map((destination, index) => (
                    <article
                      key={destination.slug}
                      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-brand-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 hover:shadow-xl"
                    >
                      <Link
                        href={`/destinations/${destination.slug}`}
                        className="flex h-full flex-col"
                      >
                        <div className="relative aspect-[16/10] overflow-hidden bg-brand-forest">
                          {destination.image ? (
                            <MediaImage
                              src={destination.image}
                              alt={destination.imageAlt || `Study in ${destination.name}`}
                              fill
                              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div
                              aria-hidden
                              className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_70%_25%,rgb(227_157_72/0.28),transparent_55%)]"
                            >
                              <span className="font-serif text-8xl text-white/15">
                                {destination.name[0]}
                              </span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/75 via-brand-forest/10 to-transparent" />
                          <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-3">
                            <span className="rounded-full border border-white/20 bg-brand-forest/70 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-sm">
                              {destination.badge || "Study destination"}
                            </span>
                            <span className="flex size-8 items-center justify-center rounded-full border border-white/30 bg-brand-forest/50 font-mono text-[10px] text-white backdrop-blur-sm">
                              {String(firstIndex + index + 1).padStart(2, "0")}
                            </span>
                          </div>
                          <div className="absolute inset-x-5 bottom-5 text-white">
                            <p className="text-[11px] font-medium text-brand-gold">
                              {destination.kicker}
                            </p>
                            <h3 className="mt-1 font-serif text-3xl leading-tight">
                              {destination.name}
                            </h3>
                          </div>
                        </div>
                        <div className="flex flex-1 flex-col p-6">
                          {destination.meta && (
                            <p className="text-[11px] font-semibold tracking-wide text-brand-forest">
                              {destination.meta}
                            </p>
                          )}
                          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-brand-muted">
                            {destination.body}
                          </p>
                          {destination.intakes.length > 0 && (
                            <p className="mt-5 text-xs leading-relaxed text-brand-charcoal">
                              <span className="font-semibold text-brand-forest">
                                Intakes
                              </span>
                              <span aria-hidden> · </span>
                              {destination.intakes.join(" · ")}
                            </p>
                          )}
                          {destination.chips.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {destination.chips.slice(0, 3).map((chip) => (
                                <span
                                  key={chip}
                                  className="rounded-full border border-brand-border bg-brand-cream px-3 py-1 text-[10px] font-medium text-brand-muted"
                                >
                                  {chip}
                                </span>
                              ))}
                            </div>
                          )}
                          <span className="mt-6 inline-flex items-center gap-2 border-t border-brand-border pt-4 text-sm font-semibold text-brand-forest transition-colors group-hover:text-amber-800">
                            Explore {destination.name}
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                          </span>
                        </div>
                      </Link>
                    </article>
                  ))}
                </div>

                <DirectoryPagination
                  page={page}
                  pageSize={PAGE_SIZE}
                  total={filteredDestinations.length}
                  itemLabel="destinations"
                  onPageChange={setPage}
                />
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}
