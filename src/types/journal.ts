/** Article fields used to render a journal card in the public directory. */
export type JournalArticleCard = {
  type?: "blog" | "guide"
  slug: string
  title: string
  category: string
  excerpt: string
  coverImage: string | null
  author: string
  readMinutes: number
  publishedAt: string
}

export type JournalFilterOption = {
  value: string
  count: number
}

export type JournalDirectoryPage = {
  items: JournalArticleCard[]
  total: number
  page: number
  pageSize: number
  categories: JournalFilterOption[]
  years: JournalFilterOption[]
}
