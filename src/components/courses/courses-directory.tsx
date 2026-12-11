"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, Check, Clock, GraduationCap, Search, X } from "lucide-react"

import { getCourseIcon } from "@/components/courses/course-icon"
import { DirectoryPagination } from "@/components/marketing/directory-pagination"
import { Reveal } from "@/components/motion/reveal"
import { useStaggerReveal } from "@/components/motion/use-stagger-reveal"
import { MediaImage } from "@/components/ui/media-image"
import { COURSE_LEVELS, TUITION_BANDS } from "@/lib/course-filters"
import { cn } from "@/lib/utils"
import type { ApiResponse } from "@/types/api"
import type { CourseDirectoryPage } from "@/types/course"

/**
 * API-backed search, field filter, destination filter, and pagination for /courses.
 * Initial data is server-rendered for SEO; interactive updates query /api/courses.
 */
export function CoursesDirectory({ initialData }: { initialData: CourseDirectoryPage }) {
  const [data, setData] = useState(initialData)
  const [activeField, setActiveField] = useState<string | null>(null)
  const [destination, setDestination] = useState("all")
  const [search, setSearch] = useState("")
  const [level, setLevel] = useState("")
  const [intake, setIntake] = useState("")
  const [tuition, setTuition] = useState("")
  const [english, setEnglish] = useState("")
  const [scholarship, setScholarship] = useState(false)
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
    if (activeField) params.set("field", activeField)
    if (destination !== "all") params.set("destination", destination)
    if (level) params.set("level", level)
    if (intake) params.set("intake", intake)
    if (tuition) params.set("tuition", tuition)
    if (english) params.set("english", english)
    if (scholarship) params.set("scholarship", "true")

    setIsLoading(true)
    setRequestError(false)

    void (async () => {
      try {
        const response = await fetch("/api/courses?" + params.toString(), {
          signal: controller.signal,
          cache: "no-store",
        })
        const result = (await response.json()) as ApiResponse<CourseDirectoryPage>
        if (!response.ok || !result.success) {
          throw new Error("Courses could not be loaded")
        }
        setData(result.data)
      } catch {
        if (!controller.signal.aborted) setRequestError(true)
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    })()

    return () => controller.abort()
  }, [
    activeField,
    destination,
    debouncedSearch,
    level,
    intake,
    tuition,
    english,
    scholarship,
    page,
  ])

  const hasFilters =
    Boolean(search.trim()) ||
    activeField !== null ||
    destination !== "all" ||
    Boolean(level || intake || tuition || english) ||
    scholarship

  const labelOf = (list: readonly { value: string; label: string }[], value: string) =>
    list.find((item) => item.value === value)?.label ?? value

  // A filter only appears once at least one course has that information.
  const selects = [
    { id: "level", label: "Study level", all: "Any level", value: level, set: setLevel, options: data.levels, text: (v: string) => labelOf(COURSE_LEVELS, v) },
    { id: "intake", label: "Intake", all: "Any intake", value: intake, set: setIntake, options: data.intakes, text: (v: string) => v },
    { id: "tuition", label: "Tuition", all: "Any tuition", value: tuition, set: setTuition, options: data.tuition, text: (v: string) => labelOf(TUITION_BANDS, v) },
    { id: "english", label: "Your English", all: "Any score", value: english, set: setEnglish, options: data.english, text: (v: string) => (v === "none" ? "No IELTS / PTE yet" : `IELTS ${v}`) },
  ].filter((select) => select.options.length > 0)

  const resetFilters = () => {
    setActiveField(null)
    setDestination("all")
    setLevel("")
    setIntake("")
    setTuition("")
    setEnglish("")
    setScholarship(false)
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
            Fields of Study
          </p>
          <h2 className="mt-4 font-serif text-3xl leading-[1.08] tracking-tight text-brand-forest sm:text-4xl lg:text-[2.625rem]">
            Popular degrees Nepali students pursue abroad.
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

      {/* API Search + Destination + Field Controls */}
      <Reveal y={18} delay={0.08} className="mt-7 rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(13rem,0.34fr)_auto] md:items-end">
          <div>
            <label
              htmlFor="courses-search"
              className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
            >
              Search courses
            </label>
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-brand-muted"
              />
              <input
                id="courses-search"
                type="text"
                inputMode="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.currentTarget.value)
                  setPage(1)
                }}
                placeholder="Search by course, field, degree level, or topic (e.g. Nursing, Data Science, MBA)…"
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

          {data.destinations.length > 0 && (
            <div>
              <label
                htmlFor="courses-destination"
                className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
              >
                Destination
              </label>
              <select
                id="courses-destination"
                value={destination}
                onChange={(event) => {
                  setDestination(event.currentTarget.value)
                  setPage(1)
                }}
                className="h-12 w-full cursor-pointer rounded-xl border border-brand-forest/15 bg-white px-4 text-sm text-brand-charcoal transition outline-none focus-visible:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/50"
              >
                <option value="all">All destinations</option>
                {data.destinations.map((item) => (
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

        {(selects.length > 0 || data.scholarships > 0) && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {selects.map((select) => (
              <div key={select.id}>
                <label
                  htmlFor={`courses-${select.id}`}
                  className="mb-2 block text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase"
                >
                  {select.label}
                </label>
                <select
                  id={`courses-${select.id}`}
                  value={select.value}
                  onChange={(event) => {
                    select.set(event.currentTarget.value)
                    setPage(1)
                  }}
                  className="h-12 w-full cursor-pointer rounded-xl border border-brand-forest/15 bg-white px-4 text-sm text-brand-charcoal transition outline-none focus-visible:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/50"
                >
                  <option value="">{select.all}</option>
                  {select.options.map((item) => (
                    <option key={item.value} value={item.value}>
                      {select.text(item.value)} ({item.count})
                    </option>
                  ))}
                </select>
              </div>
            ))}
            {data.scholarships > 0 && (
              <label className="flex h-12 cursor-pointer items-center gap-3 self-end text-sm text-brand-charcoal">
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

        {data.fields.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter courses by field of study"
            className="mt-5 flex flex-wrap gap-2 border-t border-brand-forest/10 pt-5"
          >
            <FilterTab
              active={activeField === null}
              label="All courses"
              count={data.totalAll}
              onClick={() => {
                setActiveField(null)
                setPage(1)
              }}
            />
            {data.fields.map((field) => (
              <FilterTab
                key={field.value}
                active={activeField === field.value}
                label={field.value}
                count={field.count}
                onClick={() => {
                  setActiveField(field.value)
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
          Unable to load filtered courses right now. Please try again.
        </div>
      )}

      {/* Course Cards Grid or Empty State */}
      {data.items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] px-6 py-14 text-center">
          <p className="font-serif text-2xl text-brand-forest">
            No matching courses found
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
            Try a different keyword (like &ldquo;Data Science&rdquo;,
            &ldquo;Nursing&rdquo;, or &ldquo;MBA&rdquo;) or clear your active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-brand-forest px-6 text-xs font-semibold text-[#f5f1e8] transition-colors hover:bg-brand-forest-mid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
          >
            Show all courses
          </button>
        </div>
      ) : (
        <div
          aria-busy={isLoading}
          className={cn("transition-opacity duration-200", isLoading && "opacity-60")}
        >
          <ul ref={listRef} className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((course, index) => {
              const itemNumber = (data.page - 1) * data.pageSize + index + 1
              const Icon = getCourseIcon(course.slug, course.field)

              return (
                <li key={course.slug} className="flex">
                  <Link
                    href={`/courses/${course.slug}`}
                    className="group flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] shadow-[0_18px_50px_-36px_rgb(13_39_31/0.3)] transition-all duration-200 hover:border-brand-gold/75 hover:bg-white hover:shadow-[0_24px_60px_-34px_rgb(13_39_31/0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    {course.coverImage ? (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-brand-forest">
                        <MediaImage
                          src={course.coverImage}
                          alt={course.title}
                          fill
                          sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 94vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                        <div
                          aria-hidden
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-forest/75 via-transparent to-transparent"
                        />
                        <span className="absolute bottom-3 left-4 rounded-full border border-white/15 bg-brand-forest/75 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#f5f1e8] uppercase backdrop-blur-md">
                          {course.field}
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
                            {course.field}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-medium text-brand-muted/75 tabular-nums">
                          {String(itemNumber).padStart(2, "0")}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <h3 className="font-serif text-2xl leading-snug tracking-tight text-brand-forest transition-colors duration-200 group-hover:text-amber-800">
                        {course.title}
                      </h3>

                      {(course.level || course.duration) && (
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-brand-muted">
                          {course.level && (
                            <span className="inline-flex items-center gap-1.5">
                              <GraduationCap
                                aria-hidden
                                className="size-3.5 text-amber-800"
                              />
                              {course.level}
                            </span>
                          )}
                          {course.duration && (
                            <span className="inline-flex items-center gap-1.5">
                              <Clock aria-hidden className="size-3.5 text-amber-800" />
                              {course.duration}
                            </span>
                          )}
                        </div>
                      )}

                      <p className="mt-3.5 text-sm leading-relaxed text-brand-muted">
                        {course.summary}
                      </p>

                      {course.destinations.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {course.destinations.map((country) => (
                            <span
                              key={country}
                              className="rounded-full border border-brand-forest/12 bg-white px-2.5 py-0.5 text-[11px] font-medium text-brand-forest"
                            >
                              {country}
                            </span>
                          ))}
                        </div>
                      )}

                      {course.highlights.length > 0 && (
                        <ul className="mt-5 space-y-2 border-t border-brand-forest/10 pt-4">
                          {course.highlights.slice(0, 3).map((item) => (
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
                        Explore course details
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
            itemLabel="courses"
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
