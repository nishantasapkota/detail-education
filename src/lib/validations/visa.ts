import { z } from "zod"

export const visaQuerySchema = z.object({
  country: z.string().trim().min(1).max(40).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})

export type VisaQuery = z.infer<typeof visaQuerySchema>
