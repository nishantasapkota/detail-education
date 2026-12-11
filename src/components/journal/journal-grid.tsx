"use client"

import { useEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"

import { ArticleCard } from "@/components/marketing/journal"
import { DirectoryPagination } from "@/components/marketing/directory-pagination"
import { Reveal } from "@/components/motion/reveal"
import { useStaggerReveal } from "@/components/motion/use-stagger-reveal"
import { cn } from "@/lib/utils"
import type { ArticleType } from "@/lib/article-types"
import type { ApiResponse } from "@/types/api"
import type { JournalDirectoryPage } from "@/types/journal"

/** Search and filter journal articles through the public journal API. */
export function JournalGrid({
  initialData,
  type = "blog",
}: {
  initialData: JournalDirectoryPage
  type?: ArticleType
}) {
  const noun = type === "guide" ? "guide" : "article"
  const [data, setData] = useState(initialData)
  const [active, setActive] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [year, setYear] = useState("all")
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [requestError, setRequestError] = useState(false)
  const skipInitialRequest = useRef(true)
  const gridRef = useRef<HTMLDivElement>(null)
  const gridKey = data.items.map((item) => item.slug).join(",")
  useStaggerReveal(gridRef, gridKey)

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
    const params = new URLSearchParams({ type, page: String(page) })
    if (debouncedSearch) params.set("q", debouncedSearch)
    if (active) params.set("category", active)
    if (year !== "all") params.set("year", year)

    setIsLoading(true)
    setRequestError(false)

    void (async () => {
      try {
        const response = await fetch("/api/journal?" + params.toString(), {
          signal: controller.signal,
          cache: "no-store",
        })
        const result = (await response.json()) as ApiResponse<JournalDirectoryPage>
        if (!response.ok || !result.success) {
          throw new Error("Journal results could not be loaded")
        }
        setData(result.data)
      } catch {
        if (!controller.signal.aborted) setRequestError(true)
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    })()

    return () => controller.abort()
  }, [active, debouncedSearch, page, type, year])

  const hasFilters = Boolean(search.trim()) || active !== null || year !== "all"

  const clearFilters = () => {
    setActive(null)
    setSearch("")
    setDebouncedSearch("")
    setYear("all")
    setPage(1)
  }

  return (
    <>
      <Reveal y={18} className="mb-8 rounded-3xl border border-brand-border bg-white p-5 sm:p-6">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(12rem,0.35fr)]">
          <div>
            <label
              htmlFor="journal-search"
              className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
            >
              {type === "guide" ? "Search the guides" : "Search the journal"}
            </label>
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-brand-muted"
              />
              <input
                id="journal-search"
                type="text"
                inputMode="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.currentTarget.value)
                  setPage(1)
                }}
                placeholder={`Search ${noun}s, topics or authors`}
                className="h-12 w-full rounded-xl border border-brand-border bg-brand-cream/40 pr-12 pl-11 text-sm text-brand-charcoal transition outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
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
                  className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-brand-muted transition hover:bg-brand-cream hover:text-brand-forest"
                >
                  <X aria-hidden className="size-4" />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="journal-year-filter"
              className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
            >
              Publication year
            </label>
            <select
              id="journal-year-filter"
              value={year}
              onChange={(event) => {
                setYear(event.currentTarget.value)
                setPage(1)
              }}
              className="h-12 w-full rounded-xl border border-brand-border bg-brand-cream/40 px-4 text-sm text-brand-charcoal outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
            >
              <option value="all">All years</option>
              {data.years.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.value} ({item.count})
                </option>
              ))}
            </select>
          </div>
        </div>

        {data.categories.length > 1 && (
          <div className="mt-6">
            <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase">
              Filter by category
            </p>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label={`Filter ${noun}s by category`}
            >
              <button
                type="button"
                aria-pressed={active === null}
                onClick={() => {
                  setActive(null)
                  setPage(1)
                }}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                  active === null
                    ? "border-brand-forest bg-brand-forest text-white"
                    : "border-brand-border bg-white text-brand-charcoal hover:border-brand-forest"
                )}
              >
                All categories
              </button>
              {data.categories.map((category) => (
                <button
                  key={category.value}
                  type="button"
                  aria-pressed={active === category.value}
                  onClick={() => {
                    setActive(category.value)
                    setPage(1)
                  }}
                  className={cn(
                    "rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                    active === category.value
                      ? "border-brand-forest bg-brand-forest text-white"
                      : "border-brand-border bg-white text-brand-charcoal hover:border-brand-forest"
                  )}
                >
                  {category.value} <span className="opacity-70">({category.count})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-4">
          <p aria-live="polite" className="text-xs text-brand-muted">
            {requestError
              ? `Could not update ${noun}s`
              : isLoading
                ? `Updating ${noun}s…`
                : `${data.total} ${noun}${data.total === 1 ? "" : "s"} found`}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-brand-forest underline underline-offset-4"
            >
              Clear filters
            </button>
          )}
        </div>
      </Reveal>

      {requestError ? (
        <div
          role="alert"
          className="rounded-3xl border border-brand-border bg-white px-6 py-14 text-center"
        >
          <h2 className="font-serif text-2xl text-brand-forest">
            We couldn’t load these {noun}s.
          </h2>
          <p className="mt-2 text-sm text-brand-muted">
            Change a filter or try your search again.
          </p>
        </div>
      ) : data.total === 0 ? (
        <div className="rounded-3xl border border-brand-border bg-white px-6 py-14 text-center">
          <h2 className="font-serif text-2xl text-brand-forest">
            No {noun}s match your filters.
          </h2>
          <p className="mt-2 text-sm text-brand-muted">
            Try a different search or clear the filters to browse all {noun}s.
          </p>
        </div>
      ) : (
        <div
          ref={gridRef}
          aria-busy={isLoading}
          className={cn(
            "grid gap-8 transition-opacity sm:grid-cols-2 lg:grid-cols-3",
            isLoading && "opacity-60"
          )}
        >
          {data.items.map((article) => (
            <ArticleCard key={article.slug} article={article} tone="light" />
          ))}
        </div>
      )}

      {!isLoading && !requestError && (
        <DirectoryPagination
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          itemLabel={`${noun}s`}
          onPageChange={setPage}
        />
      )}
    </>
  )
}
