import { z } from "zod"

import { SERVICE_CATEGORIES } from "@/data/seed-services"

export const serviceQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
  category: z.enum(SERVICE_CATEGORIES).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})

export type ServiceQuery = z.infer<typeof serviceQuerySchema>
