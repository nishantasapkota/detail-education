import type { MetadataRoute } from "next"

import {
  getArticles,
  getCourses,
  getEvents,
  getServices,
  getTestPrepCourses,
} from "@/services/content.service"
import { articleHref } from "@/lib/article-types"
import { getAllDestinations } from "@/services/destination.service"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXTAUTH_URL ?? "http://localhost:3000"
  const [articles, destinations, services, courses, testPrep, events] = await Promise.all(
    [
      getArticles(),
      getAllDestinations(),
      getServices(),
      getCourses(),
      getTestPrepCourses(),
      getEvents(),
    ]
  )
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/journal`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/guides`, changeFrequency: "weekly", priority: 0.8 },
    ...articles.map((a) => ({
      url: `${base}${articleHref(a)}`,
      lastModified: a.publishedAt,
      priority: 0.6,
    })),
    { url: `${base}/destinations`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/universities`, changeFrequency: "weekly", priority: 0.8 },
    ...destinations.map((d) => ({
      url: `${base}/destinations/${d.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${base}/services`, changeFrequency: "monthly", priority: 0.7 },
    ...services.map((s) => ({
      url: `${base}/services/${s.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${base}/courses`, changeFrequency: "monthly", priority: 0.7 },
    ...courses.map((c) => ({
      url: `${base}/courses/${c.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${base}/test-preparation`, changeFrequency: "monthly", priority: 0.7 },
    ...testPrep.map((t) => ({
      url: `${base}/test-preparation/${t.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${base}/success-stories`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, priority: 0.6 },
    { url: `${base}/eligibility-check`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/online-consultation`, priority: 0.6 },
    { url: `${base}/online-application`, priority: 0.5 },
    { url: `${base}/student-counseling`, priority: 0.5 },
    { url: `${base}/founder`, priority: 0.5 },
    { url: `${base}/event`, priority: 0.6 },
    ...events.map((event) => ({
      url: `${base}/events/${event.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    { url: `${base}/privacy`, priority: 0.2 },
    { url: `${base}/terms`, priority: 0.2 },
  ]
}
