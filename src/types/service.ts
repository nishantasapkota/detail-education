/** Service fields used to render a card in the public /services directory. */
export type ServiceDirectoryCard = {
  slug: string
  title: string
  category: string
  tagline: string
  summary: string
  highlights: string[]
  coverImage: string | null
  featured: boolean
}

export type ServiceFilterOption = {
  value: string
  count: number
}

export type ServiceDirectoryPage = {
  items: ServiceDirectoryCard[]
  total: number
  totalAll: number
  page: number
  pageSize: number
  categories: ServiceFilterOption[]
}
