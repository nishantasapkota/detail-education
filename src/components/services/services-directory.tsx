"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, Check, Search, X } from "lucide-react"

import { DirectoryPagination } from "@/components/marketing/directory-pagination"
import { Reveal } from "@/components/motion/reveal"
import { useStaggerReveal } from "@/components/motion/use-stagger-reveal"
import { getServiceIcon } from "@/components/services/service-icon"
import { MediaImage } from "@/components/ui/media-image"
import { cn } from "@/lib/utils"
import type { ApiResponse } from "@/types/api"
import type { ServiceDirectoryPage } from "@/types/service"

/**
 * API-backed search, category filter, and pagination for /services.
 * Initial data is server-rendered for SEO; interactive updates query /api/services.
 */
export function ServicesDirectory({
  initialData,
}: {
  initialData: ServiceDirectoryPage
}) {
  const [data, setData] = useState(initialData)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [requestError, setRequestError] = useState(false)
  const skipInitialRequest = useRef(true)
  const listRef = useRef<HTMLUListElement>(null)
  const listKey = data.items.map((item) => item.slug).join(",")
  useStaggerReveal(listRef, listKey)

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [search])

  useEffect(() => {
    if (skipInitialRequest.current) {
      skipInitialRequest.current = false
      return
    }

    const controller = new AbortController()
    const params = new URLSearchParams({ page: String(page) })
    if (debouncedSearch) params.set("q", debouncedSearch)
    if (activeCategory) params.set("category", activeCategory)

    setIsLoading(true)
    setRequestError(false)

    void (async () => {
      try {
        const response = await fetch("/api/services?" + params.toString(), {
          signal: controller.signal,
          cache: "no-store",
        })
        const result = (await response.json()) as ApiResponse<ServiceDirectoryPage>
        if (!response.ok || !result.success) {
          throw new Error("Services could not be loaded")
        }
        setData(result.data)
      } catch {
        if (!controller.signal.aborted) setRequestError(true)
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    })()

    return () => controller.abort()
  }, [activeCategory, debouncedSearch, page])

  const hasFilters = Boolean(search.trim()) || activeCategory !== null

  const resetFilters = () => {
    setActiveCategory(null)
    setSearch("")
    setDebouncedSearch("")
    setPage(1)
  }

  return (
    <div>
      {/* Header + Count */}
      <Reveal y={20} className="flex flex-col justify-between gap-6 border-b border-brand-forest/12 pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-amber-800 uppercase">
            <span aria-hidden className="h-px w-8 bg-brand-gold" />
            Our Services
          </p>
          <h2 className="mt-4 font-serif text-3xl leading-[1.08] tracking-tight text-brand-forest sm:text-4xl lg:text-[2.625rem]">
            Comprehensive support, from first questions to settling in.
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

      {/* API Search + Category Filter Controls */}
      <Reveal y={18} delay={0.08} className="mt-7 rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="services-search"
              className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
            >
              Search services
            </label>
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-brand-muted"
              />
              <input
                id="services-search"
                type="text"
                inputMode="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.currentTarget.value)
                  setPage(1)
                }}
                placeholder="Search services (e.g. Visa, SOP, Career Counseling, IELTS, Accommodation)…"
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

        {data.categories.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter services by stage"
            className="mt-5 flex flex-wrap gap-2 border-t border-brand-forest/10 pt-5"
          >
            <FilterTab
              active={activeCategory === null}
              label="All services"
              count={data.totalAll}
              onClick={() => {
                setActiveCategory(null)
                setPage(1)
              }}
            />
            {data.categories.map((cat) => (
              <FilterTab
                key={cat.value}
                active={activeCategory === cat.value}
                label={cat.value}
                count={cat.count}
                onClick={() => {
                  setActiveCategory(cat.value)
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
          Unable to load filtered services right now. Please try again.
        </div>
      )}

      {/* Services Card Grid or Empty State */}
      {data.items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] px-6 py-14 text-center">
          <p className="font-serif text-2xl text-brand-forest">
            No matching services found
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
            Try a different keyword or reset your filters to view all study abroad
            services.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-brand-forest px-6 text-xs font-semibold text-[#f5f1e8] transition-colors hover:bg-brand-forest-mid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
          >
            Show all services
          </button>
        </div>
      ) : (
        <div
          aria-busy={isLoading}
          className={cn("transition-opacity duration-200", isLoading && "opacity-60")}
        >
          <ul ref={listRef} className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((service, index) => {
              const itemNumber = (data.page - 1) * data.pageSize + index + 1
              const Icon = getServiceIcon(service.slug, service.category)

              return (
                <li key={service.slug} className="flex">
                  <Link
                    href={`/services/${service.slug}`}
                    className="group flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] shadow-[0_18px_50px_-36px_rgb(13_39_31/0.3)] transition-all duration-200 hover:border-brand-gold/75 hover:bg-white hover:shadow-[0_24px_60px_-34px_rgb(13_39_31/0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    {service.coverImage ? (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-brand-forest">
                        <MediaImage
                          src={service.coverImage}
                          alt={service.title}
                          fill
                          sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 94vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                        <div
                          aria-hidden
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-forest/70 via-transparent to-transparent"
                        />
                        <span className="absolute bottom-3 left-4 rounded-full border border-white/15 bg-brand-forest/75 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#f5f1e8] uppercase backdrop-blur-md">
                          {service.category}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-4 border-b border-brand-forest/10 bg-brand-forest/[0.025] px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden
                            className="flex size-10 items-center justify-center rounded-xl bg-brand-forest text-brand-gold transition-colors duration-200 group-hover:bg-brand-forest-mid"
                          >
                            <Icon className="size-4.5" strokeWidth={1.8} />
                          </span>
                          <span className="text-[10px] font-semibold tracking-[0.16em] text-amber-800 uppercase">
                            {service.category}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-medium text-brand-muted/75 tabular-nums">
                          {String(itemNumber).padStart(2, "0")}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <h3 className="font-serif text-2xl leading-snug tracking-tight text-brand-forest transition-colors duration-200 group-hover:text-amber-800">
                        {service.title}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-brand-muted">
                        {service.summary}
                      </p>

                      {service.highlights.length > 0 && (
                        <ul className="mt-5 space-y-2 border-t border-brand-forest/10 pt-4">
                          {service.highlights.slice(0, 3).map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-xs leading-snug text-brand-charcoal/85"
                            >
                              <span
                                aria-hidden
                                className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-brand-forest/10 text-brand-forest"
                              >
                                <Check className="size-2.5" strokeWidth={2.6} />
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-brand-forest transition-colors duration-200 group-hover:text-amber-800">
                        Read service details
                        <ArrowRight
                          aria-hidden
                          className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>

          <DirectoryPagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            itemLabel="services"
            onPageChange={setPage}
          />
        </div>
      )}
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
