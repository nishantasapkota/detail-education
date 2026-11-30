import { z } from "zod"

import { ARTICLE_CATEGORIES } from "@/lib/cms/resources/articles"

export const journalQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
  category: z.enum(ARTICLE_CATEGORIES).optional(),
  year: z.coerce.number().int().min(1900).max(2200).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})

export type JournalQuery = z.infer<typeof journalQuerySchema>
