import { z } from "zod"

export const UNIVERSITY_TYPES = [
  "Public",
  "Private",
  "College / Institute",
] as const

export type UniversityType = (typeof UNIVERSITY_TYPES)[number]

export const universityQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
  country: z.string().trim().min(1).max(60).optional(),
  type: z.enum(UNIVERSITY_TYPES).optional(),
  scholarship: z.stringbool().optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})

export type UniversityQuery = z.infer<typeof universityQuerySchema>
