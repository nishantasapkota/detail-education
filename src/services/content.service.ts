import "server-only"

import { cacheLife, cacheTag } from "next/cache"

import {
  DOCUMENTATION_COUNTRY_ORDER,
  type DocumentationCountryId,
} from "@/config/documentation"
import {
  ABOUT_DEFAULTS,
  BUSINESS_DEFAULTS,
  HOME_DEFAULTS,
  SEED_COURSES,
  SEED_SERVICES,
  SEED_TEAM,
  SEED_TESTIMONIALS,
} from "@/data/site-content"
import { COURSE_FIELDS, SEED_STUDY_COURSES } from "@/data/seed-courses"
import { SERVICE_CATEGORIES, SEED_OFFERING_SERVICES } from "@/data/seed-services"
import {
  DOCUMENTATION_TIMELINES,
  type DocumentationTimelineData,
} from "@/data/documentation-timelines"
import { ARTICLE_CATEGORIES } from "@/lib/cms/resources/articles"
import { serializeDoc, type CmsDoc } from "@/lib/cms/serialize"
import { about, business, home, privacy, terms } from "@/lib/cms/singletons"
import { connectDB } from "@/lib/db/mongoose"
import { readSingletonValues } from "@/services/singleton.service"
import type {
  CourseDirectoryCard,
  CourseDirectoryPage,
  CourseFilterOption,
} from "@/types/course"
import type { JournalDirectoryPage, JournalFilterOption } from "@/types/journal"
import type {
  ServiceDirectoryCard,
  ServiceDirectoryPage,
  ServiceFilterOption,
} from "@/types/service"
import type { VisaDirectoryPage, VisaFilterOption } from "@/types/visa"

/**
 * Everything the public site reads, cached and tagged. Admin saves call
 * updateTag(<tag>), so edits show up immediately while pages stay static.
 * Each getter falls back to bundled starter content if the database is empty
 * or unreachable, so the site never renders blank.
 */

export type HomeContent = typeof HOME_DEFAULTS
export type AboutContent = typeof ABOUT_DEFAULTS
export type BusinessContent = typeof BUSINESS_DEFAULTS & { whatsappUrl: string }

export type ProcessStep = {
  slug: string
  title: string
  stage: string
  summary: string
  linkLabel: string
}
export type Service = {
  slug: string
  title: string
  category: string
  tagline: string
  summary: string
  highlights: string[]
  body: string
  coverImage: string | null
  featured: boolean
  order: number
  seoTitle: string | null
  seoDescription: string | null
}
export type TestPrepCourse = {
  slug: string
  name: string
  tag: string
  summary: string
  points: string[]
  duration: string
  fee: string | null
}
export type Course = {
  slug: string
  title: string
  field: string
  level: string
  duration: string
  destinations: string[]
  summary: string
  highlights: string[]
  body: string
  coverImage: string | null
  featured: boolean
  order: number
  seoTitle: string | null
  seoDescription: string | null
}
export type Testimonial = {
  id: string
  name: string
  role: string
  quote: string
  photo: string | null
  verified: boolean
}
export type Partner = {
  id: string
  name: string
  country: string
  logo: string | null
  website: string | null
}
export type VisaSuccess = {
  id: string
  name: string
  country: string
  university: string | null
  intake: string | null
  photo: string
}
export type VideoStory = {
  id: string
  title: string
  studentName: string
  country: string
  university: string | null
  intake: string | null
  summary: string | null
  video: string
  thumbnail: string | null
  duration: number | null
  featured: boolean
}
export type DocumentationTimeline = DocumentationTimelineData
export type TeamMember = {
  name: string
  title: string
  bio: string
  quote: string | null
  yearsExperience: number
  photo: string | null
  featured: boolean
}
export type Article = {
  slug: string
  title: string
  category: string
  excerpt: string
  body: string
  coverImage: string | null
  author: string
  readMinutes: number
  publishedAt: string
  featured: boolean
  seoTitle: string | null
  seoDescription: string | null
}
export type PublicEvent = {
  slug: string
  title: string
  type: string
  startsAt: string
  endsAt: string | null
  location: string
  meetingUrl: string | null
  summary: string
  coverImage: string | null
  registrationOpen: boolean
}
export type PublicEventDetail = PublicEvent & { body: string }

async function find(
  collection: string,
  filter: Record<string, unknown>,
  sort: Record<string, 1 | -1>,
  limit = 0
) {
  const conn = await connectDB()
  const cursor = conn.connection.collection(collection).find(filter).sort(sort)
  if (limit) cursor.limit(limit)
  return (await cursor.toArray()).map(serializeDoc)
}

/** Runs a query; on an empty result or error, returns the fallback instead. */
async function withFallback<T>(
  label: string,
  query: () => Promise<T[]>,
  fallback: () => T[]
): Promise<T[]> {
  if (!process.env.MONGODB_URI) return fallback()
  try {
    const rows = await query()
    return rows.length ? rows : fallback()
  } catch (error) {
    console.error(`[content] ${label} read failed; using defaults`, error)
    return fallback()
  }
}

const pick = <T>(doc: CmsDoc, keys: (keyof T)[]) =>
  Object.fromEntries(keys.map((k) => [k, doc[k as string] ?? null])) as T

export async function getHomeContent(): Promise<HomeContent> {
  "use cache"
  cacheLife("days")
  cacheTag("page-home")
  return readSingletonValues<HomeContent>(home)
}

export async function getAboutContent(): Promise<AboutContent> {
  "use cache"
  cacheLife("days")
  cacheTag("page-about")
  return readSingletonValues<AboutContent>(about)
}

export async function getBusiness(): Promise<BusinessContent> {
  "use cache"
  cacheLife("days")
  cacheTag("business")
  const values = await readSingletonValues<typeof BUSINESS_DEFAULTS>(business)
  return { ...values, whatsappUrl: `https://wa.me/${values.whatsappNumber}` }
}

export async function getLegalPage(
  key: "privacy" | "terms"
): Promise<{ title: string; body: string }> {
  "use cache"
  cacheLife("days")
  cacheTag(`page-${key}`)
  return readSingletonValues(key === "privacy" ? privacy : terms)
}

/** The five-step process shown on the home page (stored in legacy "services" collection). */
export async function getProcessSteps(): Promise<ProcessStep[]> {
  "use cache"
  cacheLife("days")
  cacheTag("process-steps")
  const keys: (keyof ProcessStep)[] = ["slug", "title", "stage", "summary", "linkLabel"]
  return withFallback(
    "process-steps",
    async () =>
      (await find("services", { published: true }, { order: 1 })).map((d) =>
        pick<ProcessStep>(d, keys)
      ),
    () => SEED_SERVICES
  )
}

function mapServiceDoc(d: CmsDoc): Service {
  return {
    slug: String(d.slug ?? ""),
    title: String(d.title ?? ""),
    category: String(d.category ?? "Planning & Advisory"),
    tagline: String(d.tagline ?? ""),
    summary: String(d.summary ?? ""),
    highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
    body: String(d.body ?? ""),
    coverImage: (d.coverImage as string | null) ?? null,
    featured: Boolean(d.featured),
    order: Number(d.order ?? 0),
    seoTitle: (d.seoTitle as string | null) ?? null,
    seoDescription: (d.seoDescription as string | null) ?? null,
  }
}

/** Full consultancy services shown on /services and /services/[slug]. */
export async function getServices(): Promise<Service[]> {
  "use cache"
  cacheLife("days")
  cacheTag("offering-services")
  return withFallback(
    "offering-services",
    async () =>
      (await find("offering_services", { published: true }, { order: 1, title: 1 })).map(
        mapServiceDoc
      ),
    () => SEED_OFFERING_SERVICES
  )
}

export async function getService(slug: string): Promise<Service | null> {
  "use cache"
  cacheLife("days")
  cacheTag("offering-services")
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null
  const all = await getServices()
  return all.find((item) => item.slug === slug) ?? null
}

/** Published, CMS-managed student visa roadmaps, with bundled defaults for a fresh database. */
export async function getDocumentationTimelines(): Promise<DocumentationTimeline[]> {
  "use cache"
  cacheLife("days")
  cacheTag("documentation-timelines")

  const fallback = DOCUMENTATION_COUNTRY_ORDER.map((id) =>
    DOCUMENTATION_TIMELINES.find((item) => item.id === id)
  ).filter((item): item is DocumentationTimeline => item !== undefined)
  if (!process.env.MONGODB_URI) return fallback

  try {
    const rows = await find("documentation_timelines", {}, { order: 1 })
    if (!rows.length) return fallback
    return rows
      .filter((row) => Boolean(row.published))
      .map((row) => {
        const stages = Array.isArray(row.stages) ? row.stages : []
        return {
          id: String(row.countryId) as DocumentationCountryId,
          name: String(row.country ?? ""),
          code: String(row.code ?? ""),
          route: String(row.route ?? ""),
          targetIntakes: String(row.targetIntakes ?? ""),
          guideTimeline: String(row.guideTimeline ?? ""),
          authority: String(row.authority ?? ""),
          officialLabel: String(row.officialLabel ?? ""),
          officialUrl: String(row.officialUrl ?? ""),
          notes: Array.isArray(row.notes) ? row.notes.map(String) : [],
          steps: stages.map((stage) => {
            const storedDocuments = stage.documents
            const documents = Array.isArray(storedDocuments)
              ? storedDocuments.map(String)
              : String(storedDocuments ?? "")
                  .split(/\r?\n/)
                  .map((document) => document.trim())
                  .filter(Boolean)
            return {
              timing: String(stage.timing ?? ""),
              title: String(stage.title ?? ""),
              description: String(stage.description ?? ""),
              documents,
            }
          }),
        }
      })
  } catch (error) {
    console.error("[content] documentation timelines read failed; using defaults", error)
    return fallback
  }
}

/** Test prep cohorts (IELTS, PTE, TOEFL, SAT) stored in legacy "courses" collection. */
export async function getTestPrepCourses(): Promise<TestPrepCourse[]> {
  "use cache"
  cacheLife("days")
  cacheTag("test-prep")
  const keys: (keyof TestPrepCourse)[] = [
    "slug",
    "name",
    "tag",
    "summary",
    "points",
    "duration",
    "fee",
  ]
  return withFallback(
    "test-prep",
    async () =>
      (await find("courses", { published: true }, { order: 1 })).map((d) =>
        pick<TestPrepCourse>(d, keys)
      ),
    () => SEED_COURSES
  )
}

function mapCourseDoc(d: CmsDoc): Course {
  return {
    slug: String(d.slug ?? ""),
    title: String(d.title ?? ""),
    field: String(d.field ?? "Technology & Data"),
    level: String(d.level ?? ""),
    duration: String(d.duration ?? ""),
    destinations: Array.isArray(d.destinations) ? d.destinations.map(String) : [],
    summary: String(d.summary ?? ""),
    highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
    body: String(d.body ?? ""),
    coverImage: (d.coverImage as string | null) ?? null,
    featured: Boolean(d.featured),
    order: Number(d.order ?? 0),
    seoTitle: (d.seoTitle as string | null) ?? null,
    seoDescription: (d.seoDescription as string | null) ?? null,
  }
}

/** Study abroad academic courses shown on /courses and /courses/[slug]. */
export async function getCourses(): Promise<Course[]> {
  "use cache"
  cacheLife("days")
  cacheTag("study-courses")
  return withFallback(
    "study-courses",
    async () =>
      (await find("study_courses", { published: true }, { order: 1, title: 1 })).map(
        mapCourseDoc
      ),
    () => SEED_STUDY_COURSES
  )
}

export async function getCourse(slug: string): Promise<Course | null> {
  "use cache"
  cacheLife("days")
  cacheTag("study-courses")
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null
  const all = await getCourses()
  return all.find((item) => item.slug === slug) ?? null
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache"
  cacheLife("days")
  cacheTag("testimonials")
  return withFallback(
    "testimonials",
    async () =>
      (await find("testimonials", { published: true }, { order: 1, createdAt: -1 })).map(
        (d) => ({
          id: d.id,
          name: String(d.name),
          role: String(d.role ?? ""),
          quote: String(d.quote),
          photo: (d.photo as string | null) ?? null,
          verified: !!d.verified,
        })
      ),
    () => SEED_TESTIMONIALS.map((t, i) => ({ ...t, id: String(i) }))
  )
}

/** Published partner institutions for the home page logo marquee. Empty → the section is hidden. */
export async function getPartners(): Promise<Partner[]> {
  "use cache"
  cacheLife("days")
  cacheTag("partners")
  return withFallback(
    "partners",
    async () =>
      (await find("partners", { published: true }, { order: 1, name: 1 })).map((d) => ({
        id: d.id,
        name: String(d.name),
        country: String(d.country ?? ""),
        logo: (d.logo as string | null) ?? null,
        website: (d.website as string | null) ?? null,
      })),
    () => []
  )
}

/** Published visa grants with a photo, for the home page gallery. Empty → the section is hidden. */
export async function getVisaSuccesses(): Promise<VisaSuccess[]> {
  "use cache"
  cacheLife("days")
  cacheTag("visas")
  return withFallback(
    "visas",
    async () =>
      (
        await find(
          "visa_successes",
          { published: true, photo: { $nin: [null, ""] } },
          { order: 1, createdAt: -1 }
        )
      ).map((d) => ({
        id: d.id,
        name: String(d.name),
        country: String(d.country ?? ""),
        university: (d.university as string | null) ?? null,
        intake: (d.intake as string | null) ?? null,
        photo: String(d.photo),
      })),
    () => []
  )
}

/** The member shown in the "personal attention" card: featured first, else the first. */
export async function getFeaturedTeamMember(): Promise<TeamMember | null> {
  "use cache"
  cacheLife("days")
  cacheTag("team")
  const keys: (keyof TeamMember)[] = [
    "name",
    "title",
    "bio",
    "quote",
    "yearsExperience",
    "photo",
    "featured",
  ]
  const rows = await withFallback(
    "team",
    async () =>
      (await find("team", { published: true }, { featured: -1, order: 1 }, 1)).map((d) =>
        pick<TeamMember>(d, keys)
      ),
    () => SEED_TEAM
  )
  return rows[0] ?? null
}

/** Everyone published on Team, featured first, for the about page. */
export async function getTeam(): Promise<TeamMember[]> {
  "use cache"
  cacheLife("days")
  cacheTag("team")
  const keys: (keyof TeamMember)[] = [
    "name",
    "title",
    "bio",
    "quote",
    "yearsExperience",
    "photo",
    "featured",
  ]
  return withFallback(
    "team",
    async () =>
      (await find("team", { published: true }, { featured: -1, order: 1 })).map((d) =>
        pick<TeamMember>(d, keys)
      ),
    () => SEED_TEAM
  )
}

/** Published events for the public events page. */
export async function getEvents(): Promise<PublicEvent[]> {
  "use cache"
  cacheLife("hours")
  cacheTag("events")

  const asIso = (value: unknown) => {
    const date = value instanceof Date ? value : new Date(String(value ?? ""))
    return Number.isNaN(date.getTime()) ? "" : date.toISOString()
  }

  return withFallback(
    "events",
    async () =>
      (await find("events", { status: "published" }, { startsAt: 1 })).map((d) => ({
        slug: String(d.slug ?? ""),
        title: String(d.title ?? ""),
        type: String(d.type ?? "Event"),
        startsAt: asIso(d.startsAt),
        endsAt: d.endsAt ? asIso(d.endsAt) : null,
        location: String(d.location ?? ""),
        meetingUrl: (d.meetingUrl as string | null) ?? null,
        summary: String(d.summary ?? ""),
        coverImage: (d.coverImage as string | null) ?? null,
        registrationOpen: d.registrationOpen !== false,
      })),
    () => []
  )
}

/** Up to `limit` published events for the home page, prioritizing upcoming dates first. */
export async function getHomeEvents(limit = 3): Promise<PublicEvent[]> {
  "use cache"
  cacheLife("hours")
  cacheTag("events")

  const all = await getEvents()
  if (all.length === 0) return []

  const now = Date.now()
  const upcoming = all.filter((event) => {
    const end = event.endsAt
      ? new Date(event.endsAt).getTime()
      : new Date(event.startsAt).getTime()
    return end >= now
  })

  if (upcoming.length > 0) return upcoming.slice(0, limit)
  // If all published events have already passed, show the most recent ones.
  return [...all].reverse().slice(0, limit)
}

export async function getEvent(slug: string): Promise<PublicEventDetail | null> {
  "use cache"
  cacheLife("hours")
  cacheTag("events")
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null

  const asIso = (value: unknown) => {
    const date = value instanceof Date ? value : new Date(String(value ?? ""))
    return Number.isNaN(date.getTime()) ? "" : date.toISOString()
  }

  const [event] = await withFallback(
    "event",
    async () =>
      (await find("events", { status: "published", slug }, { startsAt: 1 }, 1)).map(
        (d) => ({
          slug: String(d.slug ?? ""),
          title: String(d.title ?? ""),
          type: String(d.type ?? "Event"),
          startsAt: asIso(d.startsAt),
          endsAt: d.endsAt ? asIso(d.endsAt) : null,
          location: String(d.location ?? ""),
          meetingUrl: (d.meetingUrl as string | null) ?? null,
          summary: String(d.summary ?? ""),
          body: String(d.body ?? ""),
          coverImage: (d.coverImage as string | null) ?? null,
          registrationOpen: d.registrationOpen !== false,
        })
      ),
    () => []
  )
  return event ?? null
}

const ARTICLE_KEYS: (keyof Article)[] = [
  "slug",
  "title",
  "category",
  "excerpt",
  "body",
  "coverImage",
  "author",
  "readMinutes",
  "publishedAt",
  "featured",
  "seoTitle",
  "seoDescription",
]

const JOURNAL_CARD_KEYS: (keyof import("@/types/journal").JournalArticleCard)[] = [
  "slug",
  "title",
  "category",
  "excerpt",
  "coverImage",
  "author",
  "readMinutes",
  "publishedAt",
]

const livingArticles = () => ({ status: "published", publishedAt: { $lte: new Date() } })

const JOURNAL_PAGE_SIZE = 9

function emptyJournalDirectory(
  page: number,
  categories: JournalFilterOption[] = [],
  years: JournalFilterOption[] = []
): JournalDirectoryPage {
  return {
    items: [],
    total: 0,
    page,
    pageSize: JOURNAL_PAGE_SIZE,
    categories,
    years,
  }
}

/** Cached filter counts shared by the server-rendered journal and API requests. */
async function getJournalFilterOptions(): Promise<{
  categories: JournalFilterOption[]
  years: JournalFilterOption[]
}> {
  "use cache"
  cacheLife("hours")
  cacheTag("articles")

  if (!process.env.MONGODB_URI) return { categories: [], years: [] }

  try {
    const conn = await connectDB()
    const [facets] = await conn.connection
      .collection("articles")
      .aggregate<{
        categories: { _id: string; count: number }[]
        years: { _id: number; count: number }[]
      }>([
        { $match: livingArticles() },
        {
          $facet: {
            categories: [
              { $group: { _id: "$category", count: { $sum: 1 } } },
              { $sort: { _id: 1 } },
            ],
            years: [
              { $group: { _id: { $year: "$publishedAt" }, count: { $sum: 1 } } },
              { $sort: { _id: -1 } },
            ],
          },
        },
      ])
      .toArray()

    const categoryCounts = new Map(
      (facets?.categories ?? []).map((item) => [item._id, Number(item.count)])
    )

    return {
      categories: ARTICLE_CATEGORIES.flatMap((value) => {
        const count = categoryCounts.get(value) ?? 0
        return count > 0 ? [{ value, count }] : []
      }),
      years: (facets?.years ?? [])
        .filter((item) => Number.isInteger(item._id))
        .map((item) => ({ value: String(item._id), count: Number(item.count) })),
    }
  } catch (error) {
    console.error("[content] journal filters read failed", error)
    return { categories: [], years: [] }
  }
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&")
}

/** Server-side search, filtering and pagination for published journal cards. */
export async function getJournalDirectoryPage({
  q = "",
  category,
  year,
  page = 1,
}: {
  q?: string
  category?: string
  year?: number
  page?: number
} = {}): Promise<JournalDirectoryPage> {
  const currentPage = Math.max(1, Math.floor(page))
  const filters = await getJournalFilterOptions()

  if (!process.env.MONGODB_URI) {
    return emptyJournalDirectory(currentPage, filters.categories, filters.years)
  }

  const now = new Date()
  const publishedAt: { $lte: Date; $gte?: Date; $lt?: Date } = { $lte: now }
  if (year) {
    publishedAt.$gte = new Date(Date.UTC(year, 0, 1))
    publishedAt.$lt = new Date(Date.UTC(year + 1, 0, 1))
  }

  const mongoFilter: Record<string, unknown> = {
    status: "published",
    publishedAt,
  }
  if (category) mongoFilter.category = category
  const normalizedQuery = q.trim().slice(0, 100)
  if (normalizedQuery) {
    const searchExpression = { $regex: escapeRegex(normalizedQuery), $options: "i" }
    mongoFilter.$or = ["title", "category", "excerpt", "body", "author"].map((field) => ({
      [field]: searchExpression,
    }))
  }

  try {
    const conn = await connectDB()
    const collection = conn.connection.collection("articles")
    const [rows, total] = await Promise.all([
      collection
        .find(mongoFilter)
        .sort({ publishedAt: -1 })
        .skip((currentPage - 1) * JOURNAL_PAGE_SIZE)
        .limit(JOURNAL_PAGE_SIZE)
        .toArray(),
      collection.countDocuments(mongoFilter),
    ])

    return {
      items: rows.map((row) =>
        pick<import("@/types/journal").JournalArticleCard>(
          serializeDoc(row),
          JOURNAL_CARD_KEYS
        )
      ),
      total,
      page: currentPage,
      pageSize: JOURNAL_PAGE_SIZE,
      categories: filters.categories,
      years: filters.years,
    }
  } catch (error) {
    console.error("[content] journal directory read failed", error)
    return emptyJournalDirectory(currentPage, filters.categories, filters.years)
  }
}

/** Cached first page so the public directory remains server-rendered and indexable. */
export async function getInitialJournalDirectoryPage(): Promise<JournalDirectoryPage> {
  "use cache"
  cacheLife("hours")
  cacheTag("articles")
  return getJournalDirectoryPage()
}

/**
 * Published articles, newest first. No fallback: seed articles are drafts,
 * so an empty journal simply hides its home section.
 */
export async function getArticles(
  options: { limit?: number; featuredFirst?: boolean } = {}
): Promise<Article[]> {
  "use cache"
  cacheLife("hours")
  cacheTag("articles")
  if (!process.env.MONGODB_URI) return []
  try {
    const sort: Record<string, 1 | -1> = options.featuredFirst
      ? { featured: -1, publishedAt: -1 }
      : { publishedAt: -1 }
    const docs = await find("articles", livingArticles(), sort, options.limit ?? 0)
    return docs.map((d) => pick<Article>(d, ARTICLE_KEYS))
  } catch (error) {
    console.error("[content] articles read failed", error)
    return []
  }
}

export async function getArticle(slug: string): Promise<Article | null> {
  "use cache"
  cacheLife("hours")
  cacheTag("articles")
  if (!process.env.MONGODB_URI || !/^[a-z0-9-]{1,80}$/.test(slug)) return null
  const [doc] = await find(
    "articles",
    { ...livingArticles(), slug },
    { publishedAt: -1 },
    1
  )
  return doc ? pick<Article>(doc, ARTICLE_KEYS) : null
}

const DIRECTORY_PAGE_SIZE = 9

function toCourseCard(course: Course): CourseDirectoryCard {
  return {
    slug: course.slug,
    title: course.title,
    field: course.field,
    level: course.level,
    duration: course.duration,
    destinations: course.destinations,
    summary: course.summary,
    highlights: course.highlights,
    coverImage: course.coverImage,
    featured: course.featured,
  }
}

function toServiceCard(service: Service): ServiceDirectoryCard {
  return {
    slug: service.slug,
    title: service.title,
    category: service.category,
    tagline: service.tagline,
    summary: service.summary,
    highlights: service.highlights,
    coverImage: service.coverImage,
    featured: service.featured,
  }
}

function buildFallbackCourseDirectory({
  q = "",
  field,
  destination,
  page = 1,
}: {
  q?: string
  field?: string
  destination?: string
  page?: number
}): CourseDirectoryPage {
  const all = SEED_STUDY_COURSES.filter((c) => c.published)
  const fieldCounts = new Map<string, number>()
  const destCounts = new Map<string, number>()
  for (const item of all) {
    fieldCounts.set(item.field, (fieldCounts.get(item.field) ?? 0) + 1)
    for (const d of item.destinations) {
      destCounts.set(d, (destCounts.get(d) ?? 0) + 1)
    }
  }
  const normalizedQuery = q.trim().toLowerCase()
  const filtered = all.filter((item) => {
    if (field && item.field !== field) return false
    if (destination && !item.destinations.includes(destination)) return false
    if (!normalizedQuery) return true
    const haystack = [
      item.title,
      item.field,
      item.level,
      item.duration,
      item.summary,
      ...item.destinations,
      ...item.highlights,
    ]
      .join(" ")
      .toLowerCase()
    return haystack.includes(normalizedQuery)
  })
  const start = (page - 1) * DIRECTORY_PAGE_SIZE
  return {
    items: filtered.slice(start, start + DIRECTORY_PAGE_SIZE).map(toCourseCard),
    total: filtered.length,
    totalAll: all.length,
    page,
    pageSize: DIRECTORY_PAGE_SIZE,
    fields: COURSE_FIELDS.flatMap((value) => {
      const count = fieldCounts.get(value) ?? 0
      return count > 0 ? [{ value, count }] : []
    }),
    destinations: Array.from(destCounts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([value, count]) => ({ value, count })),
  }
}

/** Server-side search, filtering, facets, and pagination for /courses and /api/courses. */
export async function getCourseDirectoryPage({
  q = "",
  field,
  destination,
  page = 1,
}: {
  q?: string
  field?: string
  destination?: string
  page?: number
} = {}): Promise<CourseDirectoryPage> {
  const currentPage = Math.max(1, Math.floor(page))
  if (!process.env.MONGODB_URI) {
    return buildFallbackCourseDirectory({ q, field, destination, page: currentPage })
  }

  const mongoFilter: Record<string, unknown> = { published: true }
  if (field) mongoFilter.field = field
  if (destination) mongoFilter.destinations = destination
  const normalizedQuery = q.trim().slice(0, 100)
  if (normalizedQuery) {
    const searchExpression = { $regex: escapeRegex(normalizedQuery), $options: "i" }
    mongoFilter.$or = [
      "title",
      "field",
      "level",
      "duration",
      "summary",
      "body",
      "destinations",
      "highlights",
    ].map((key) => ({ [key]: searchExpression }))
  }

  try {
    const conn = await connectDB()
    const collection = conn.connection.collection("study_courses")
    const totalAll = await collection.countDocuments({ published: true })
    if (totalAll === 0) {
      return buildFallbackCourseDirectory({ q, field, destination, page: currentPage })
    }

    const [[facets], rows, total] = await Promise.all([
      collection
        .aggregate<{
          fields: { _id: string; count: number }[]
          destinations: { _id: string; count: number }[]
        }>([
          { $match: { published: true } },
          {
            $facet: {
              fields: [
                { $group: { _id: "$field", count: { $sum: 1 } } },
                { $sort: { _id: 1 } },
              ],
              destinations: [
                { $unwind: "$destinations" },
                { $group: { _id: "$destinations", count: { $sum: 1 } } },
                { $sort: { _id: 1 } },
              ],
            },
          },
        ])
        .toArray(),
      collection
        .find(mongoFilter)
        .sort({ order: 1, title: 1 })
        .skip((currentPage - 1) * DIRECTORY_PAGE_SIZE)
        .limit(DIRECTORY_PAGE_SIZE)
        .toArray(),
      collection.countDocuments(mongoFilter),
    ])

    const fieldCountMap = new Map(
      (facets?.fields ?? []).map((item) => [item._id, Number(item.count)])
    )
    const fields: CourseFilterOption[] = COURSE_FIELDS.flatMap((value) => {
      const count = fieldCountMap.get(value) ?? 0
      return count > 0 ? [{ value, count }] : []
    })
    for (const [value, count] of fieldCountMap.entries()) {
      if (value && count > 0 && !fields.some((f) => f.value === value)) {
        fields.push({ value, count })
      }
    }

    const destinations: CourseFilterOption[] = (facets?.destinations ?? [])
      .filter((item) => Boolean(item._id))
      .map((item) => ({ value: String(item._id), count: Number(item.count) }))

    return {
      items: rows.map((row) => toCourseCard(mapCourseDoc(serializeDoc(row)))),
      total,
      totalAll,
      page: currentPage,
      pageSize: DIRECTORY_PAGE_SIZE,
      fields,
      destinations,
    }
  } catch (error) {
    console.error("[content] course directory read failed; using defaults", error)
    return buildFallbackCourseDirectory({ q, field, destination, page: currentPage })
  }
}

/** Cached first page so /courses remains server-rendered and indexable. */
export async function getInitialCourseDirectoryPage(): Promise<CourseDirectoryPage> {
  "use cache"
  cacheLife("days")
  cacheTag("study-courses")
  return getCourseDirectoryPage()
}

function buildFallbackServiceDirectory({
  q = "",
  category,
  page = 1,
}: {
  q?: string
  category?: string
  page?: number
}): ServiceDirectoryPage {
  const all = SEED_OFFERING_SERVICES.filter((s) => s.published)
  const categoryCounts = new Map<string, number>()
  for (const item of all) {
    categoryCounts.set(item.category, (categoryCounts.get(item.category) ?? 0) + 1)
  }
  const normalizedQuery = q.trim().toLowerCase()
  const filtered = all.filter((item) => {
    if (category && item.category !== category) return false
    if (!normalizedQuery) return true
    const haystack = [
      item.title,
      item.category,
      item.tagline,
      item.summary,
      ...item.highlights,
    ]
      .join(" ")
      .toLowerCase()
    return haystack.includes(normalizedQuery)
  })
  const start = (page - 1) * DIRECTORY_PAGE_SIZE
  return {
    items: filtered.slice(start, start + DIRECTORY_PAGE_SIZE).map(toServiceCard),
    total: filtered.length,
    totalAll: all.length,
    page,
    pageSize: DIRECTORY_PAGE_SIZE,
    categories: SERVICE_CATEGORIES.flatMap((value) => {
      const count = categoryCounts.get(value) ?? 0
      return count > 0 ? [{ value, count }] : []
    }),
  }
}

/** Server-side search, category filter, facets, and pagination for /services and /api/services. */
export async function getServiceDirectoryPage({
  q = "",
  category,
  page = 1,
}: {
  q?: string
  category?: string
  page?: number
} = {}): Promise<ServiceDirectoryPage> {
  const currentPage = Math.max(1, Math.floor(page))
  if (!process.env.MONGODB_URI) {
    return buildFallbackServiceDirectory({ q, category, page: currentPage })
  }

  const mongoFilter: Record<string, unknown> = { published: true }
  if (category) mongoFilter.category = category
  const normalizedQuery = q.trim().slice(0, 100)
  if (normalizedQuery) {
    const searchExpression = { $regex: escapeRegex(normalizedQuery), $options: "i" }
    mongoFilter.$or = [
      "title",
      "category",
      "tagline",
      "summary",
      "body",
      "highlights",
    ].map((key) => ({ [key]: searchExpression }))
  }

  try {
    const conn = await connectDB()
    const collection = conn.connection.collection("offering_services")
    const totalAll = await collection.countDocuments({ published: true })
    if (totalAll === 0) {
      return buildFallbackServiceDirectory({ q, category, page: currentPage })
    }

    const [[facets], rows, total] = await Promise.all([
      collection
        .aggregate<{
          categories: { _id: string; count: number }[]
        }>([
          { $match: { published: true } },
          {
            $facet: {
              categories: [
                { $group: { _id: "$category", count: { $sum: 1 } } },
                { $sort: { _id: 1 } },
              ],
            },
          },
        ])
        .toArray(),
      collection
        .find(mongoFilter)
        .sort({ order: 1, title: 1 })
        .skip((currentPage - 1) * DIRECTORY_PAGE_SIZE)
        .limit(DIRECTORY_PAGE_SIZE)
        .toArray(),
      collection.countDocuments(mongoFilter),
    ])

    const categoryCountMap = new Map(
      (facets?.categories ?? []).map((item) => [item._id, Number(item.count)])
    )
    const categories: ServiceFilterOption[] = SERVICE_CATEGORIES.flatMap((value) => {
      const count = categoryCountMap.get(value) ?? 0
      return count > 0 ? [{ value, count }] : []
    })
    for (const [value, count] of categoryCountMap.entries()) {
      if (value && count > 0 && !categories.some((c) => c.value === value)) {
        categories.push({ value, count })
      }
    }

    return {
      items: rows.map((row) => toServiceCard(mapServiceDoc(serializeDoc(row)))),
      total,
      totalAll,
      page: currentPage,
      pageSize: DIRECTORY_PAGE_SIZE,
      categories,
    }
  } catch (error) {
    console.error("[content] service directory read failed; using defaults", error)
    return buildFallbackServiceDirectory({ q, category, page: currentPage })
  }
}

/** Cached first page so /services remains server-rendered and indexable. */
export async function getInitialServiceDirectoryPage(): Promise<ServiceDirectoryPage> {
  "use cache"
  cacheLife("days")
  cacheTag("offering-services")
  return getServiceDirectoryPage()
}

/**
 * Published student video stories (from Admin → Video stories).
 * If none have been curated yet, falls back to any Cloudinary videos uploaded
 * directly in the Media Library so uploaded videos appear immediately.
 */
export async function getVideoStories(): Promise<VideoStory[]> {
  "use cache"
  cacheLife("hours")
  cacheTag("video-stories")
  if (!process.env.MONGODB_URI) return []

  try {
    const curated = await find(
      "video_stories",
      { published: true, video: { $nin: [null, ""] } },
      { featured: -1, order: 1, createdAt: -1 }
    )
    if (curated.length > 0) {
      return curated.map((d) => ({
        id: d.id,
        title: String(d.title ?? ""),
        studentName: String(d.studentName ?? ""),
        country: String(d.country ?? ""),
        university: (d.university as string | null) ?? null,
        intake: (d.intake as string | null) ?? null,
        summary: (d.summary as string | null) ?? null,
        video: String(d.video),
        thumbnail: (d.thumbnail as string | null) ?? null,
        duration: typeof d.duration === "number" ? d.duration : null,
        featured: Boolean(d.featured),
      }))
    }

    const mediaVideos = await find(
      "media",
      {
        $or: [{ resourceType: "video" }, { mimeType: /^video\//i }],
        url: { $regex: /^https:\/\/res\.cloudinary\.com\// },
      },
      { createdAt: -1 },
      24
    )
    return mediaVideos.map((d) => {
      const rawName = String(d.name ?? "Student story").replace(/\.[^.]+$/, "")
      const cleanName = rawName.replace(/[-_]+/g, " ").trim() || "Student story"
      return {
        id: d.id,
        title: String(d.alt || cleanName),
        studentName: "Detail Student",
        country: "",
        university: null,
        intake: null,
        summary: null,
        video: String(d.url),
        thumbnail: null,
        duration: typeof d.duration === "number" ? d.duration : null,
        featured: false,
      }
    })
  } catch (error) {
    console.error("[content] video stories read failed", error)
    return []
  }
}

const VISA_PAGE_SIZE = 12

/** Server-side country filtering and pagination for /success-stories and /api/visas. */
export async function getVisaDirectoryPage({
  country,
  page = 1,
}: {
  country?: string
  page?: number
} = {}): Promise<VisaDirectoryPage> {
  const currentPage = Math.max(1, Math.floor(page))
  if (!process.env.MONGODB_URI) {
    return {
      items: [],
      total: 0,
      totalAll: 0,
      page: currentPage,
      pageSize: VISA_PAGE_SIZE,
      countries: [],
    }
  }

  const baseFilter = { published: true, photo: { $nin: [null, ""] } }
  const mongoFilter: Record<string, unknown> = { ...baseFilter }
  if (country) mongoFilter.country = country

  try {
    const conn = await connectDB()
    const collection = conn.connection.collection("visa_successes")
    const [[facets], rows, total, totalAll] = await Promise.all([
      collection
        .aggregate<{ countries: { _id: string; count: number }[] }>([
          { $match: baseFilter },
          {
            $facet: {
              countries: [
                { $match: { country: { $nin: [null, ""] } } },
                { $group: { _id: "$country", count: { $sum: 1 } } },
                { $sort: { count: -1, _id: 1 } },
              ],
            },
          },
        ])
        .toArray(),
      collection
        .find(mongoFilter)
        .sort({ order: 1, createdAt: -1 })
        .skip((currentPage - 1) * VISA_PAGE_SIZE)
        .limit(VISA_PAGE_SIZE)
        .toArray(),
      collection.countDocuments(mongoFilter),
      collection.countDocuments(baseFilter),
    ])

    const countries: VisaFilterOption[] = (facets?.countries ?? [])
      .filter((item) => Boolean(item._id))
      .map((item) => ({ value: String(item._id), count: Number(item.count) }))

    return {
      items: rows.map((row) => {
        const d = serializeDoc(row)
        return {
          id: d.id,
          name: String(d.name),
          country: String(d.country ?? ""),
          university: (d.university as string | null) ?? null,
          intake: (d.intake as string | null) ?? null,
          photo: String(d.photo),
        }
      }),
      total,
      totalAll,
      page: currentPage,
      pageSize: VISA_PAGE_SIZE,
      countries,
    }
  } catch (error) {
    console.error("[content] visa directory read failed", error)
    return {
      items: [],
      total: 0,
      totalAll: 0,
      page: currentPage,
      pageSize: VISA_PAGE_SIZE,
      countries: [],
    }
  }
}

/** Cached first page so /success-stories visa gallery stays fast and indexable. */
export async function getInitialVisaDirectoryPage(): Promise<VisaDirectoryPage> {
  "use cache"
  cacheLife("days")
  cacheTag("visas")
  return getVisaDirectoryPage()
}
