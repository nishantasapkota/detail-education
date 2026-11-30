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
  topCountry: "Cyprus" | "United Kingdom" | "New Zealand" | "Finland"
  backupCountry: "Cyprus" | "United Kingdom" | "New Zealand" | "Finland"
  scholarshipEstimate: string
  highlights: string[]
  foundation: boolean
  dependentNotice: string | null
}

const HIGHLIGHTS: Record<EligibilityMatch["topCountry"], string[]> = {
  Cyprus: [
    "Budget-friendly tuition options in Europe",
    "Some universities offer flexible English entry routes",
    "British-style degrees at selected EU campuses",
  ],
  "United Kingdom": [
    "One-year master’s programmes can reduce study time",
    "Scholarships may be available at participating universities",
    "A wide choice of globally recognized degrees",
  ],
  "New Zealand": [
    "Strong post-study work options for eligible qualifications",
    "Partner work options may be available for some programmes",
    "Research-led universities and a welcoming student environment",
  ],
  Finland: [
    "A European study experience with scholarship opportunities",
    "Family applications may be possible subject to visa requirements",
    "A strong environment for technology and innovation",
  ],
}

/** Deterministic profile matching; special routing rules take precedence over scores. */
export function matchEligibility(answers: EligibilityAnswers): EligibilityMatch {
  const scores: Record<EligibilityMatch["topCountry"], number> = {
    Cyprus: 0,
    "United Kingdom": 0,
    "New Zealand": 0,
    Finland: 0,
  }

  if (answers.studyLevel === "masters") {
    scores["United Kingdom"] += 1
    scores["New Zealand"] += 2
    scores.Finland += 2
  } else if (answers.studyLevel === "bachelor") {
    scores["New Zealand"] += 1
  } else {
    scores.Cyprus += 2
  }

  if (answers.academics === "high") {
    scores["United Kingdom"] += 2
    scores["New Zealand"] += 3
    scores.Finland += 3
  } else if (answers.academics === "mid") {
    scores["United Kingdom"] += 2
    scores["New Zealand"] += 2
    scores.Finland += 2
  } else if (answers.academics === "low") {
    scores.Cyprus += 2
    scores["United Kingdom"] += 1
  } else {
    scores.Cyprus += 2
  }

  if (answers.gap === "fresh") scores["New Zealand"] += 2
  if (answers.gap === "oneToThree") {
    scores.Cyprus += 1
    scores["New Zealand"] += 1
  }
  if (answers.gap === "overThree") scores.Cyprus += 3

  if (answers.english === "high") {
    scores["United Kingdom"] += 2
    scores["New Zealand"] += 3
    scores.Finland += 2
    scores.Cyprus += 1
  } else if (answers.english === "mid") {
    scores.Cyprus += 3
    scores["United Kingdom"] += 2
    scores["New Zealand"] += 1
    scores.Finland += 1
  } else {
    scores.Cyprus += 4
  }

  if (answers.budget === "low") {
    scores.Cyprus += 5
    scores.Finland += 1
  } else if (answers.budget === "moderate") {
    scores.Finland += 3
    scores.Cyprus += 2
  } else {
    scores["United Kingdom"] += 3
    scores["New Zealand"] += 3
    scores.Finland += 1
  }

  if (answers.priority === "affordable") scores.Cyprus += 5
  if (answers.priority === "work") {
    scores["New Zealand"] += 5
    scores["United Kingdom"] += 1
  }
  if (answers.priority === "spouse") {
    scores["New Zealand"] += answers.studyLevel === "masters" ? 6 : 3
    scores.Finland += answers.studyLevel === "masters" ? 5 : 3
  }
  if (answers.priority === "fast") scores["United Kingdom"] += 4

  const ranking = (Object.keys(scores) as EligibilityMatch["topCountry"][]).sort(
    (a, b) => scores[b] - scores[a]
  )

  const spouseMasterPriority =
    answers.priority === "spouse" && answers.studyLevel === "masters"

  if (answers.english === "notTaken" && answers.budget === "low") {
    const remaining = ranking.filter((country) => country !== "Cyprus")
    if (spouseMasterPriority) {
      ranking.splice(
        0,
        ranking.length,
        "Cyprus",
        "New Zealand",
        "Finland",
        ...remaining.filter(
          (country) => country !== "New Zealand" && country !== "Finland"
        )
      )
    } else {
      ranking.splice(0, ranking.length, "Cyprus", ...remaining)
    }
  } else if (spouseMasterPriority) {
    ranking.splice(
      0,
      ranking.length,
      "New Zealand",
      "Finland",
      ...ranking.filter((country) => country !== "New Zealand" && country !== "Finland")
    )
  }

  const topCountry = ranking[0]
  const scholarshipEstimate =
    topCountry === "United Kingdom" && answers.academics === "high"
      ? "Potentially £3,000–£5,000 at participating universities"
      : answers.academics === "awaiting" || answers.academics === "low"
        ? "To be assessed after an academic and pathway review"
        : "University-specific awards may be available; a counselor can shortlist current options"

  return {
    topCountry,
    backupCountry: ranking[1],
    scholarshipEstimate,
    highlights: HIGHLIGHTS[topCountry],
    foundation: answers.academics === "awaiting",
    dependentNotice:
      answers.priority === "spouse"
        ? "UK taught master’s courses generally do not qualify for student dependants. Eligible research or doctoral courses and some government-sponsored cases are exceptions; confirm the current rules for your course."
        : null,
  }
}
