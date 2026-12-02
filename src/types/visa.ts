import type { VisaSuccess } from "@/services/content.service"

export type VisaFilterOption = {
  value: string
  count: number
}

export type VisaDirectoryPage = {
  items: VisaSuccess[]
  total: number
  totalAll: number
  page: number
  pageSize: number
  countries: VisaFilterOption[]
}
