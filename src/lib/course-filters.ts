/** Pure search and filter logic for the course finder. */

export const COURSE_LEVELS = [
  { value: "foundation", label: "Diploma / foundation" },
  { value: "bachelor", label: "Bachelor’s" },
  { value: "masters", label: "Master’s" },
] as const

export const COURSE_INTAKES = [
  "January",
  "February",
  "April",
  "May",
  "July",
  "September",
  "October",
  "November",
] as const

export const TUITION_BANDS = [
  { value: "low", label: "Under NPR 9 lakhs a year" },
  { value: "moderate", label: "NPR 9–18 lakhs a year" },
  { value: "high", label: "Over NPR 18 lakhs a year" },
] as const

export const IELTS_SCORES = ["5.5", "6.0", "6.5", "7.0"] as const

export type CourseRequirements = {
  levels: string[]
  intakes: string[]
  tuitionBand: string
  tuitionNote: string
  minIelts: string
  noTestAccepted: boolean
  academicRequirement: string
  scholarship: boolean
  scholarshipNote: string
}

export type CourseFilters = {
  q?: string
  field?: string
  destination?: string
  level?: string
  intake?: string
  tuition?: string
  /** An IELTS score the student has, or "none" for no test. */
  english?: string
  scholarship?: boolean
}

type Searchable = CourseRequirements & {
  title: string
  field: string
  level: string
  duration: string
  summary: string
  body: string
  destinations: string[]
  highlights: string[]
}

/** Ticked levels, or else whatever the free-text level mentions. */
export function courseLevels(course: { levels: string[]; level: string }) {
  if (course.levels.length > 0) return course.levels
  const text = course.level.toLowerCase()
  return [
    /diploma|foundation|pathway/.test(text) && "foundation",
    /bachelor|undergrad/.test(text) && "bachelor",
    /master|postgrad|mba/.test(text) && "masters",
  ].filter((value): value is string => Boolean(value))
}

function acceptsEnglish(course: CourseRequirements, english: string) {
  if (english === "none") return course.noTestAccepted
  return course.minIelts !== "" && Number(course.minIelts) <= Number(english)
}

export function matchesCourse(course: Searchable, filters: CourseFilters) {
  if (filters.field && course.field !== filters.field) return false
  if (filters.destination && !course.destinations.includes(filters.destination)) return false
  if (filters.level && !courseLevels(course).includes(filters.level)) return false
  if (filters.intake && !course.intakes.includes(filters.intake)) return false
  if (filters.tuition && course.tuitionBand !== filters.tuition) return false
  if (filters.english && !acceptsEnglish(course, filters.english)) return false
  if (filters.scholarship && !course.scholarship) return false
  const q = filters.q?.trim().toLowerCase()
  if (!q) return true
  return [
    course.title,
    course.field,
    course.level,
    course.duration,
    course.summary,
    course.body,
    ...course.destinations,
    ...course.highlights,
  ]
    .join(" ")
    .toLowerCase()
    .includes(q)
}

/** Filter choices that at least one course can satisfy, with how many. */
export function courseFacets(courses: Searchable[]) {
  const count = (test: (course: Searchable) => boolean) => courses.filter(test).length
  const options = (values: readonly string[], test: (c: Searchable, v: string) => boolean) =>
    values
      .map((value) => ({ value, count: count((c) => test(c, value)) }))
      .filter((option) => option.count > 0)

  return {
    levels: options(
      COURSE_LEVELS.map((l) => l.value),
      (c, v) => courseLevels(c).includes(v)
    ),
    intakes: options(COURSE_INTAKES, (c, v) => c.intakes.includes(v)),
    tuition: options(
      TUITION_BANDS.map((b) => b.value),
      (c, v) => c.tuitionBand === v
    ),
    english: options(["none", ...IELTS_SCORES], acceptsEnglish),
    scholarships: count((c) => c.scholarship),
  }
}
