/**
 * Starter countries for the eligibility quiz, used until they are edited in
 * Admin → Quiz countries. `pnpm db:seed --quiz` copies them into the database.
 *
 * Keep this file free of "@/" imports: the seed script runs it with plain Node.
 */
export const DEFAULT_QUIZ_COUNTRIES = [
  {
    name: "New Zealand",
    studyLevels: ["bachelor", "masters"],
    academics: ["high", "mid"],
    english: ["high", "mid"],
    budget: ["flexible"],
    gap: ["fresh", "oneToThree"],
    priorities: ["work", "spouse"],
    highlights: [
      "Strong post-study work options for eligible qualifications",
      "Partner work options may be available for some programmes",
      "Research-led universities and a welcoming student environment",
    ],
    scholarshipNote: "",
    dependentNote: "",
    order: 1,
    published: true,
  },
  {
    name: "Cyprus",
    studyLevels: ["bachelor", "masters", "pathway"],
    academics: ["high", "mid", "low", "awaiting"],
    english: ["high", "mid", "notTaken"],
    budget: ["low", "moderate"],
    gap: ["fresh", "oneToThree", "overThree"],
    priorities: ["affordable"],
    highlights: [
      "Budget-friendly tuition options in Europe",
      "Some universities offer flexible English entry routes",
      "British-style degrees at selected EU campuses",
    ],
    scholarshipNote: "",
    dependentNote: "",
    order: 2,
    published: true,
  },
  {
    name: "United Kingdom",
    studyLevels: ["bachelor", "masters", "pathway"],
    academics: ["high", "mid", "low"],
    english: ["high", "mid"],
    budget: ["flexible"],
    gap: ["fresh", "oneToThree"],
    priorities: ["fast", "work"],
    highlights: [
      "One-year master’s programmes can reduce study time",
      "Scholarships may be available at participating universities",
      "A wide choice of globally recognized degrees",
    ],
    scholarshipNote: "Potentially £3,000–£5,000 at participating universities",
    dependentNote:
      "UK taught master’s courses generally do not qualify for student dependants. Eligible research or doctoral courses and some government-sponsored cases are exceptions; confirm the current rules for your course.",
    order: 3,
    published: true,
  },
  {
    name: "Finland",
    studyLevels: ["bachelor", "masters"],
    academics: ["high", "mid"],
    english: ["high", "mid"],
    budget: ["moderate", "flexible"],
    gap: ["fresh", "oneToThree", "overThree"],
    priorities: ["spouse"],
    highlights: [
      "A European study experience with scholarship opportunities",
      "Family applications may be possible subject to visa requirements",
      "A strong environment for technology and innovation",
    ],
    scholarshipNote: "",
    dependentNote: "",
    order: 4,
    published: true,
  },
]
