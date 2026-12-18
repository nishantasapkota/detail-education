import { articles } from "@/lib/cms/resources/articles"
import { courses } from "@/lib/cms/resources/courses"
import { destinations } from "@/lib/cms/resources/destinations"
import { documentation } from "@/lib/cms/resources/documentation"
import { events } from "@/lib/cms/resources/events"
import { partners } from "@/lib/cms/resources/partners"
import { processSteps } from "@/lib/cms/resources/process-steps"
import { quizCountries } from "@/lib/cms/resources/quiz-countries"
import { services } from "@/lib/cms/resources/services"
import { team } from "@/lib/cms/resources/team"
import { testPrep } from "@/lib/cms/resources/test-prep"
import { testimonials } from "@/lib/cms/resources/testimonials"
import { universities } from "@/lib/cms/resources/universities"
import { videoStories } from "@/lib/cms/resources/video-stories"
import { visaSuccesses } from "@/lib/cms/resources/visa-successes"
import type { ResourceDef } from "@/lib/cms/types"

/** Every CMS content type, by URL key (/admin/<key>). */
export const RESOURCES = {
  destinations,
  universities,
  documentation,
  articles,
  courses,
  "test-prep": testPrep,
  services,
  "process-steps": processSteps,
  testimonials,
  team,
  partners,
  visas: visaSuccesses,
  "video-stories": videoStories,
  events,
  "quiz-countries": quizCountries,
} satisfies Record<string, ResourceDef>

export type ResourceKey = keyof typeof RESOURCES

export function getResource(key: string): ResourceDef | null {
  return (RESOURCES as Record<string, ResourceDef>)[key] ?? null
}
