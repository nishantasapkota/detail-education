export const DOCUMENTATION_COUNTRY_ORDER = [
  "canada",
  "usa",
  "uk",
  "finland",
  "italy",
  "malta",
  "cyprus",
  "dubai",
  "india",
  "japan",
  "australia",
  "new-zealand",
  "germany",
] as const

export type DocumentationCountryId = (typeof DOCUMENTATION_COUNTRY_ORDER)[number]

export const DOCUMENTATION_COUNTRY_LABELS: Record<DocumentationCountryId, string> = {
  canada: "Canada",
  usa: "United States",
  uk: "United Kingdom",
  finland: "Finland",
  italy: "Italy",
  malta: "Malta",
  cyprus: "Cyprus",
  dubai: "Dubai",
  india: "India",
  japan: "Japan",
  australia: "Australia",
  "new-zealand": "New Zealand",
  germany: "Germany",
}

const COUNTRY_ALIASES: Record<string, DocumentationCountryId> = {
  us: "usa",
  usa: "usa",
  "united states": "usa",
  "united states of america": "usa",
  uk: "uk",
  "united kingdom": "uk",
  britain: "uk",
  "great britain": "uk",
  uae: "dubai",
  dubai: "dubai",
  "united arab emirates": "dubai",
  nz: "new-zealand",
  "new zealand": "new-zealand",
  "new-zealand": "new-zealand",
}

/**
 * Resolves a country slug, alias, or display label (e.g. "usa", "uk", "new-zealand",
 * "Australia") to its canonical display name ("United States", "United Kingdom", etc.).
 */
export function resolveUniversityCountry(input?: string | null): string | undefined {
  const raw = input?.trim()
  if (!raw) return undefined
  const lower = raw.toLowerCase()

  if (lower in DOCUMENTATION_COUNTRY_LABELS) {
    return DOCUMENTATION_COUNTRY_LABELS[lower as DocumentationCountryId]
  }
  const alias = COUNTRY_ALIASES[lower]
  if (alias) return DOCUMENTATION_COUNTRY_LABELS[alias]

  for (const id of DOCUMENTATION_COUNTRY_ORDER) {
    if (DOCUMENTATION_COUNTRY_LABELS[id].toLowerCase() === lower) {
      return DOCUMENTATION_COUNTRY_LABELS[id]
    }
  }
  return raw
}

/** Converts a canonical country name or alias to its URL slug (e.g. "United States" -> "usa"). */
export function countryToSlug(country: string): string {
  const lower = country.trim().toLowerCase()
  if (lower in DOCUMENTATION_COUNTRY_LABELS) return lower
  if (lower in COUNTRY_ALIASES) return COUNTRY_ALIASES[lower]
  for (const id of DOCUMENTATION_COUNTRY_ORDER) {
    if (DOCUMENTATION_COUNTRY_LABELS[id].toLowerCase() === lower) return id
  }
  return lower.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
}
