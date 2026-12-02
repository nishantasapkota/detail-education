import { z } from "zod"

import { COURSE_FIELDS } from "@/data/seed-courses"

export const courseQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
  field: z.enum(COURSE_FIELDS).optional(),
  destination: z.string().trim().min(1).max(40).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})

export type CourseQuery = z.infer<typeof courseQuerySchema>
