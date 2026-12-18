"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Banknote,
  Building2,
  CalendarDays,
  Landmark,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react"

import { DirectoryPagination } from "@/components/marketing/directory-pagination"
import { GoldButton } from "@/components/marketing/gold-button"
import { Reveal } from "@/components/motion/reveal"
import { useStaggerReveal } from "@/components/motion/use-stagger-reveal"
import { MediaImage } from "@/components/ui/media-image"
import { countryToSlug, resolveUniversityCountry } from "@/config/documentation"
import { cn } from "@/lib/utils"
import { UNIVERSITY_TYPES, type UniversityType } from "@/lib/validations/university"
import type { ApiResponse } from "@/types/api"
import type { UniversityDirectoryPage } from "@/types/university"

function parseInitialType(raw: string | null): UniversityType | "" {
  if (!raw) return ""
  return (UNIVERSITY_TYPES as readonly string[]).includes(raw)
    ? (raw as UniversityType)
    : ""
}

/**
 * API-backed search, country filter, type filter, scholarship filter, and pagination
 * for /universities. Initial unfiltered data is server-rendered; interactive updates
 * and URL-filtered landings (e.g. /universities?country=canada) query /api/universities.
 */
export function UniversitiesDirectory({
  initialData,
}: {
  initialData: UniversityDirectoryPage
}) {
  const searchParams = useSearchParams()

  const initialCountry = resolveUniversityCountry(searchParams.get("country")) ?? "all"
  const initialQuery = searchParams.get("q")?.trim() ?? ""
  const initialType = parseInitialType(searchParams.get("type"))
  const initialScholarship = searchParams.get("scholarship") === "true"
  const initialPage = Math.max(1, Number(searchParams.get("page")) || 1)
  const hasInitialQuery =
    initialCountry !== "all" ||
    Boolean(initialQuery) ||
    Boolean(initialType) ||
    initialScholarship ||
    initialPage > 1

  const [data, setData] = useState(initialData)
  const [country, setCountry] = useState(initialCountry)
  const [type, setType] = useState<UniversityType | "">(initialType)
  const [scholarship, setScholarship] = useState(initialScholarship)
  const [search, setSearch] = useState(initialQuery)
  const [debouncedSearch, setDebouncedSearch] = useState(initialQuery)
  const [page, setPage] = useState(initialPage)
  const [isLoading, setIsLoading] = useState(hasInitialQuery)
  const [hasSyncedInitialQuery, setHasSyncedInitialQuery] = useState(!hasInitialQuery)
  const [requestError, setRequestError] = useState(false)

  const skipInitialRequest = useRef(!hasInitialQuery)
  const topRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listKey = data.items.map((item) => item.slug || item.id).join(",")
  useStaggerReveal(listRef, listKey)

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [search])

  // Keep the browser URL in sync with active filters and page without triggering a full navigation.
  useEffect(() => {
    const params = new URLSearchParams()
    if (country !== "all") params.set("country", countryToSlug(country))
    if (debouncedSearch) params.set("q", debouncedSearch)
    if (type) params.set("type", type)
    if (scholarship) params.set("scholarship", "true")
    if (page > 1) params.set("page", String(page))

    const queryString = params.toString()
    const nextUrl = queryString ? `/universities?${queryString}` : "/universities"
    const currentUrl = window.location.pathname + window.location.search
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl)
    }
  }, [country, debouncedSearch, type, scholarship, page])

  useEffect(() => {
    if (skipInitialRequest.current) {
      skipInitialRequest.current = false
      return
    }

    const controller = new AbortController()
    const params = new URLSearchParams({ page: String(page) })
    if (debouncedSearch) params.set("q", debouncedSearch)
    if (country !== "all") params.set("country", countryToSlug(country))
    if (type) params.set("type", type)
    if (scholarship) params.set("scholarship", "true")

    setIsLoading(true)
    setRequestError(false)

    void (async () => {
      try {
        const response = await fetch("/api/universities?" + params.toString(), {
          signal: controller.signal,
          cache: "no-store",
        })
        const result = (await response.json()) as ApiResponse<UniversityDirectoryPage>
        if (!response.ok || !result.success) {
          throw new Error("Universities could not be loaded")
        }
        setData(result.data)
      } catch {
        if (!controller.signal.aborted) setRequestError(true)
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
          setHasSyncedInitialQuery(true)
        }
      }
    })()

    return () => controller.abort()
  }, [country, debouncedSearch, type, scholarship, page])

  const countryOptions = useMemo(() => {
    const list = [...data.countries]
    if (
      country !== "all" &&
      !list.some((item) => item.value.toLowerCase() === country.toLowerCase())
    ) {
      list.unshift({ value: country, slug: countryToSlug(country), count: 0 })
    }
    return list
  }, [data.countries, country])

  const hasFilters =
    Boolean(search.trim()) ||
    country !== "all" ||
    Boolean(type) ||
    scholarship

  const resetFilters = () => {
    setCountry("all")
    setType("")
    setScholarship(false)
    setSearch("")
    setDebouncedSearch("")
    setPage(1)
  }

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage)
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  if (data.totalAll === 0 && !isLoading) {
    return (
      <div className="rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-10 text-center">
        <p className="font-serif text-2xl text-brand-forest">
          {country !== "all"
            ? `No universities listed for ${country} yet.`
            : "Our university directory is being updated."}
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
          Speak with a counsellor in Kathmandu for a tailored shortlist of{" "}
          {country !== "all" ? `${country} universities` : "international universities"},
          entry criteria, and scholarship options.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <GoldButton href="/#consultation" size="sm">
            Book free counselling
          </GoldButton>
          {country !== "all" && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-brand-forest/20 bg-white px-5 text-xs font-semibold text-brand-forest transition-colors hover:border-brand-gold"
            >
              Clear country filter
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div ref={topRef} className="scroll-mt-24">
      {/* Header + Count */}
      <Reveal
        y={20}
        className="flex flex-col justify-between gap-6 border-b border-brand-forest/12 pb-8 lg:flex-row lg:items-end"
      >
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-amber-800 uppercase">
            <span aria-hidden className="h-px w-8 bg-brand-gold" />
            {country !== "all" ? `${country} Institutions` : "Institution Directory"}
          </p>
          <h2 className="mt-4 font-serif text-3xl leading-[1.08] tracking-tight text-brand-forest sm:text-4xl lg:text-[2.625rem]">
            {country !== "all"
              ? `Universities in ${country}.`
              : "Universities and colleges by study destination."}
          </h2>
        </div>

        <p
          aria-live="polite"
          className="font-mono text-xs tracking-[0.14em] text-brand-muted uppercase"
        >
          {isLoading
            ? "Updating results…"
            : `Showing ${String(data.items.length).padStart(2, "0")} of ${String(data.total).padStart(2, "0")} matching`}
        </p>
      </Reveal>

      {/* API Search + Country + Type + Scholarship Controls */}
      <Reveal
        y={18}
        delay={0.08}
        className="mt-7 rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-5 sm:p-6"
      >
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(13rem,0.34fr)_auto] md:items-end">
          <div>
            <label
              htmlFor="universities-search"
              className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
            >
              Search universities
            </label>
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-brand-muted"
              />
              <input
                id="universities-search"
                type="text"
                inputMode="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.currentTarget.value)
                  setPage(1)
                }}
                placeholder="Search by university, city, ranking, or popular program…"
                className="h-12 w-full rounded-xl border border-brand-forest/15 bg-white pr-12 pl-11 text-sm text-brand-charcoal transition outline-none placeholder:text-brand-muted/75 focus-visible:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/50"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("")
                    setDebouncedSearch("")
                    setPage(1)
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-brand-muted transition-colors hover:bg-brand-forest/5 hover:text-brand-forest focus-visible:outline-2 focus-visible:outline-brand-gold"
                >
                  <X aria-hidden className="size-4" />
                </button>
              )}
            </div>
          </div>

          {countryOptions.length > 0 && (
            <div>
              <label
                htmlFor="universities-country"
                className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
              >
                Country
              </label>
              <select
                id="universities-country"
                value={country}
                onChange={(event) => {
                  setCountry(event.currentTarget.value)
                  setPage(1)
                }}
                className="h-12 w-full cursor-pointer rounded-xl border border-brand-forest/15 bg-white px-4 text-sm text-brand-charcoal transition outline-none focus-visible:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/50"
              >
                <option value="all">All countries</option>
                {countryOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.value} ({item.count})
                  </option>
                ))}
              </select>
            </div>
          )}

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-brand-forest/15 bg-white px-4 text-xs font-semibold text-brand-forest transition-colors hover:border-brand-gold hover:text-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
            >
              Reset filters
            </button>
          )}
        </div>

        {(data.types.length > 0 || data.scholarships > 0) && (
          <div className="mt-4 flex flex-wrap items-end gap-4">
            {data.types.length > 0 && (
              <div className="w-full sm:w-56">
                <label
                  htmlFor="universities-type"
                  className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
                >
                  Institution type
                </label>
                <select
                  id="universities-type"
                  value={type}
                  onChange={(event) => {
                    setType(event.currentTarget.value as UniversityType | "")
                    setPage(1)
                  }}
                  className="h-12 w-full cursor-pointer rounded-xl border border-brand-forest/15 bg-white px-4 text-sm text-brand-charcoal transition outline-none focus-visible:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/50"
                >
                  <option value="">Any type</option>
                  {data.types.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.value} ({item.count})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {data.scholarships > 0 && (
              <label className="flex h-12 cursor-pointer items-center gap-3 text-sm text-brand-charcoal">
                <input
                  type="checkbox"
                  checked={scholarship}
                  onChange={(event) => {
                    setScholarship(event.currentTarget.checked)
                    setPage(1)
                  }}
                  className="size-4 accent-brand-forest"
                />
                Scholarships available ({data.scholarships})
              </label>
            )}
          </div>
        )}

        {countryOptions.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter universities by country"
            className="mt-5 flex flex-wrap gap-2 border-t border-brand-forest/10 pt-5"
          >
            <FilterTab
              active={country === "all"}
              label="All countries"
              count={data.totalAll}
              onClick={() => {
                setCountry("all")
                setPage(1)
              }}
            />
            {countryOptions.map((item) => (
              <FilterTab
                key={item.value}
                active={country.toLowerCase() === item.value.toLowerCase()}
                label={item.value}
                count={item.count}
                onClick={() => {
                  setCountry(item.value)
                  setPage(1)
                }}
              />
            ))}
          </div>
        )}
      </Reveal>

      {requestError && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
        >
          Unable to load filtered universities right now. Please try again.
        </div>
      )}

      {/* Loading Skeleton on initial filtered load */}
      {!hasSyncedInitialQuery || (isLoading && data.items.length === 0) ? (
        <UniversitiesGridSkeleton />
      ) : data.items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] px-6 py-14 text-center">
          <p className="font-serif text-2xl text-brand-forest">
            {country !== "all" && !search.trim() && !type && !scholarship
              ? `No universities listed for ${country} yet`
              : "No matching universities found"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
            Try switching to another country, using a different search term, or clear your
            active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-brand-forest px-6 text-xs font-semibold text-[#f5f1e8] transition-colors hover:bg-brand-forest-mid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
          >
            Show all universities
          </button>
        </div>
      ) : (
        <div
          aria-busy={isLoading}
          className={cn("transition-opacity duration-200", isLoading && "opacity-60")}
        >
          <ul ref={listRef} className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((uni, index) => {
              const itemNumber = (data.page - 1) * data.pageSize + index + 1
              return (
                <li key={uni.slug || uni.id} className="flex">
                  <article className="group flex w-full flex-col overflow-hidden rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] shadow-[0_18px_50px_-36px_rgb(13_39_31/0.3)] transition-all duration-200 hover:border-brand-gold/75 hover:bg-white hover:shadow-[0_24px_60px_-34px_rgb(13_39_31/0.4)]">
                    {uni.coverImage ? (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-brand-forest">
                        <MediaImage
                          src={uni.coverImage}
                          alt={uni.name}
                          fill
                          sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 94vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                        <div
                          aria-hidden
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-forest/80 via-transparent to-transparent"
                        />
                        <div className="absolute right-4 bottom-3 left-4 flex items-end justify-between gap-3">
                          <span className="rounded-full border border-white/15 bg-brand-forest/75 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#f5f1e8] uppercase backdrop-blur-md">
                            {uni.country}
                          </span>
                          {uni.logo && (
                            <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/25 bg-white p-1.5 shadow-md">
                              <MediaImage
                                src={uni.logo}
                                alt={`${uni.name} logo`}
                                fill
                                sizes="44px"
                                className="object-contain p-1"
                              />
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-4 border-b border-brand-forest/10 bg-brand-forest/[0.025] px-6 py-4">
                        <div className="flex items-center gap-3">
                          {uni.logo ? (
                            <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-forest/10 bg-white p-1.5">
                              <MediaImage
                                src={uni.logo}
                                alt={`${uni.name} logo`}
                                fill
                                sizes="44px"
                                className="object-contain p-1"
                              />
                            </span>
                          ) : (
                            <span
                              aria-hidden
                              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-gold transition-colors duration-200 group-hover:bg-brand-forest-mid"
                            >
                              <Landmark className="size-4.5" strokeWidth={1.8} />
                            </span>
                          )}
                          <span className="text-[10px] font-semibold tracking-[0.16em] text-amber-800 uppercase">
                            {uni.country}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-medium text-brand-muted/75 tabular-nums">
                          {String(itemNumber).padStart(2, "0")}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-serif text-2xl leading-snug tracking-tight text-brand-forest">
                          {uni.name}
                        </h3>
                        {uni.featured && (
                          <span className="shrink-0 rounded-full border border-brand-gold/40 bg-brand-gold/12 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-900 uppercase">
                            Featured
                          </span>
                        )}
                      </div>

                      {(uni.city || uni.type || uni.ranking) && (
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-brand-muted">
                          {uni.city && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin aria-hidden className="size-3.5 text-amber-800" />
                              {uni.city}
                            </span>
                          )}
                          {uni.type && (
                            <span className="inline-flex items-center gap-1.5">
                              <Building2
                                aria-hidden
                                className="size-3.5 text-amber-800"
                              />
                              {uni.type}
                            </span>
                          )}
                          {uni.ranking && (
                            <span className="inline-flex items-center gap-1.5">
                              <Award aria-hidden className="size-3.5 text-amber-800" />
                              {uni.ranking}
                            </span>
                          )}
                        </div>
                      )}

                      {uni.summary && (
                        <p className="mt-3.5 text-sm leading-relaxed text-brand-muted">
                          {uni.summary}
                        </p>
                      )}

                      {(uni.tuition || uni.intakes || uni.scholarshipAvailable) && (
                        <dl className="mt-4 space-y-2 border-t border-brand-forest/10 pt-4 text-xs text-brand-charcoal/85">
                          {uni.tuition && (
                            <div className="flex items-start gap-2">
                              <Banknote
                                aria-hidden
                                className="mt-0.5 size-3.5 shrink-0 text-amber-800"
                              />
                              <dt className="sr-only">Tuition</dt>
                              <dd>{uni.tuition}</dd>
                            </div>
                          )}
                          {uni.intakes && (
                            <div className="flex items-start gap-2">
                              <CalendarDays
                                aria-hidden
                                className="mt-0.5 size-3.5 shrink-0 text-amber-800"
                              />
                              <dt className="sr-only">Intakes</dt>
                              <dd>Intakes: {uni.intakes}</dd>
                            </div>
                          )}
                          {uni.scholarshipAvailable && (
                            <div className="flex items-center gap-2 font-medium text-brand-forest">
                              <Sparkles
                                aria-hidden
                                className="size-3.5 shrink-0 text-brand-gold"
                              />
                              <dt className="sr-only">Scholarships</dt>
                              <dd>Scholarships available</dd>
                            </div>
                          )}
                        </dl>
                      )}

                      {uni.programs.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {uni.programs.map((program) => (
                            <span
                              key={program}
                              className="rounded-full border border-brand-forest/12 bg-white px-2.5 py-0.5 text-[11px] font-medium text-brand-forest"
                            >
                              {program}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                        <Link
                          href="/online-consultation"
                          className="group/cta inline-flex items-center gap-2 text-sm font-semibold text-brand-forest transition-colors duration-200 hover:text-amber-800 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                        >
                          Enquire to apply
                          <ArrowRight
                            aria-hidden
                            className="size-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                          />
                        </Link>
                        {uni.website && (
                          <a
                            href={uni.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-brand-forest/15 bg-white px-3 py-1.5 text-xs font-medium text-brand-forest transition-colors hover:border-brand-gold hover:text-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                          >
                            Website
                            <ArrowUpRight aria-hidden className="size-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>

          <DirectoryPagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            itemLabel="universities"
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  )
}

export function UniversitiesDirectoryFallback() {
  return (
    <div>
      <div className="h-24 animate-pulse rounded-2xl bg-brand-forest/5" />
      <UniversitiesGridSkeleton />
    </div>
  )
}

function UniversitiesGridSkeleton() {
  return (
    <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          className="h-72 animate-pulse rounded-2xl border border-brand-forest/10 bg-[#fdfbf7]"
        />
      ))}
    </div>
  )
}

function FilterTab({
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
          : "border-brand-forest/15 bg-white text-brand-forest hover:border-brand-gold"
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
