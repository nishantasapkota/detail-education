export type University = {
  id: string
  name: string
  slug: string
  country: string
  city: string
  type: string
  ranking: string
  tuition: string
  intakes: string
  summary: string
  programs: string[]
  scholarshipAvailable: boolean
  website: string | null
  logo: string | null
  coverImage: string | null
  featured: boolean
}

export type UniversityCountryOption = {
  value: string
  slug: string
  count: number
}

export type UniversityFilterOption = {
  value: string
  count: number
}

export type UniversityDirectoryPage = {
  items: University[]
  total: number
  totalAll: number
  page: number
  pageSize: number
  countries: UniversityCountryOption[]
  types: UniversityFilterOption[]
  scholarships: number
}
