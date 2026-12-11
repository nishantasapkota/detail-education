import { z } from "zod"

import { COURSE_FIELDS } from "@/data/seed-courses"
import { COURSE_INTAKES, COURSE_LEVELS, IELTS_SCORES, TUITION_BANDS } from "@/lib/course-filters"

export const courseQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
  field: z.enum(COURSE_FIELDS).optional(),
  destination: z.string().trim().min(1).max(40).optional(),
  level: z.enum(COURSE_LEVELS.map((l) => l.value)).optional(),
  intake: z.enum(COURSE_INTAKES).optional(),
  tuition: z.enum(TUITION_BANDS.map((b) => b.value)).optional(),
  english: z.enum(["none", ...IELTS_SCORES]).optional(),
  scholarship: z.stringbool().optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})

export type CourseQuery = z.infer<typeof courseQuerySchema>
