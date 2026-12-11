import type { EligibilityAnswers } from "@/lib/validations/lead"

export const ELIGIBILITY_QUESTIONS: {
  id: keyof EligibilityAnswers
  prompt: string
  options: { value: string; label: string; description?: string }[]
}[] = [
  {
    id: "studyLevel",
    prompt: "What level of study are you planning next?",
    options: [
      {
        value: "bachelor",
        label: "Bachelor’s degree",
        description: "Completed +2 / A-Levels",
      },
      {
        value: "masters",
        label: "Master’s / postgraduate",
        description: "Completed a bachelor’s degree",
      },
      { value: "pathway", label: "Diploma / pathway / foundation" },
    ],
  },
  {
    id: "academics",
    prompt: "What was your overall score in your last qualification?",
    options: [
      {
        value: "high",
        label: "3.2+ GPA or 75%+",
        description: "May qualify for merit awards",
      },
      { value: "mid", label: "2.6–3.19 GPA or 60–74%" },
      { value: "low", label: "2.0–2.59 GPA or 50–59%" },
      { value: "awaiting", label: "Below 2.0 GPA or awaiting results" },
    ],
  },
  {
    id: "gap",
    prompt: "How long has it been since you last graduated?",
    options: [
      { value: "fresh", label: "Fresh graduate / less than 1 year" },
      {
        value: "oneToThree",
        label: "1–3 years",
        description: "With experience or a valid reason",
      },
      { value: "overThree", label: "More than 3 years" },
    ],
  },
  {
    id: "english",
    prompt: "What is your English proficiency status?",
    options: [
      { value: "high", label: "IELTS 6.5+ / PTE 58+ / equivalent" },
      { value: "mid", label: "IELTS 5.5–6.0 / PTE 46–57" },
      {
        value: "notTaken",
        label: "I haven’t taken a test yet",
        description: "I’d like to explore MOI, Duolingo or other options",
      },
    ],
  },
  {
    id: "budget",
    prompt: "What is your approximate annual tuition budget?",
    options: [
      {
        value: "low",
        label: "Under €6,000 / NPR 9 lakhs",
        description: "Budget-friendly priority",
      },
      { value: "moderate", label: "€6,000–€12,000 / NPR 9–18 lakhs" },
      {
        value: "flexible",
        label: "£13,000–£18,000 / NZ$30,000+",
        description: "Flexible budget for more options",
      },
    ],
  },
  {
    id: "priority",
    prompt: "What matters most to you after you land?",
    options: [
      { value: "affordable", label: "Affordable fees and flexible English entry" },
      { value: "work", label: "Post-study work options and a future pathway" },
      { value: "spouse", label: "Bringing a spouse or dependent" },
      { value: "fast", label: "A fast offer and a globally recognized degree" },
    ],
  },
]

export type EligibilityMatch = {
  topCountry: string
  /** Empty when only one country fits the study level. */
  backupCountry: string
  scholarshipEstimate: string
  highlights: string[]
  foundation: boolean
  dependentNotice: string | null
}

/** One recommendable country and the quiz answers it suits. */
export type QuizCountry = {
  name: string
  studyLevels: string[]
  academics: string[]
  english: string[]
  budget: string[]
  gap: string[]
  priorities: string[]
  highlights: string[]
  scholarshipNote: string
  dependentNote: string
}

function score(country: QuizCountry, answers: EligibilityAnswers) {
  let total = 0
  if (country.academics.includes(answers.academics)) total += 3
  if (country.english.includes(answers.english)) total += 3
  if (country.budget.includes(answers.budget)) total += 3
  if (country.gap.includes(answers.gap)) total += 1
  if (country.priorities.includes(answers.priority)) total += 3
  return total
}

/**
 * Countries offering the study level, ranked by how many answers they suit.
 * `countries` must be non-empty and in admin order, which breaks ties.
 */
export function matchEligibility(
  answers: EligibilityAnswers,
  countries: QuizCountry[]
): EligibilityMatch {
  const offering = countries.filter((c) => c.studyLevels.includes(answers.studyLevel))
  const [top, backup] = (offering.length > 0 ? offering : countries)
    .map((country) => ({ country, total: score(country, answers) }))
    .sort((a, b) => b.total - a.total)
    .map((item) => item.country)

  const strong = answers.academics === "high" || answers.academics === "mid"
  const scholarshipEstimate = !strong
    ? "To be assessed after an academic and pathway review"
    : (answers.academics === "high" && top.scholarshipNote) ||
      "University-specific awards may be available; a counselor can shortlist current options"

  return {
    topCountry: top.name,
    backupCountry: backup?.name ?? "",
    scholarshipEstimate,
    highlights: top.highlights,
    foundation: answers.academics === "awaiting",
    dependentNotice: answers.priority === "spouse" ? top.dependentNote || null : null,
  }
}
