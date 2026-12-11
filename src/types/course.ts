/** Course fields used to render a card in the public /courses directory. */
export type CourseDirectoryCard = {
  slug: string
  title: string
  field: string
  level: string
  duration: string
  destinations: string[]
  summary: string
  highlights: string[]
  coverImage: string | null
  featured: boolean
}

export type CourseFilterOption = {
  value: string
  count: number
}

export type CourseDirectoryPage = {
  items: CourseDirectoryCard[]
  total: number
  totalAll: number
  page: number
  pageSize: number
  fields: CourseFilterOption[]
  destinations: CourseFilterOption[]
  levels: CourseFilterOption[]
  intakes: CourseFilterOption[]
  tuition: CourseFilterOption[]
  english: CourseFilterOption[]
  scholarships: number
}
