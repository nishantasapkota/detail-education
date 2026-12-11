import { z } from "zod"

import { order, stringList } from "@/lib/cms/fields"
import { defineResource, type Option } from "@/lib/cms/types"
import { ELIGIBILITY_QUESTIONS } from "@/lib/eligibility-quiz"
import { eligibilityAnswersSchema } from "@/lib/validations/lead"

/** The quiz's own answers become the tick boxes, so the two cannot drift apart. */
function answersTo(id: string): Option[] {
  const question = ELIGIBILITY_QUESTIONS.find((item) => item.id === id)
  return (question?.options ?? []).map(({ value, label }) => ({ value, label }))
}

const answers = eligibilityAnswersSchema.shape
const many = <T extends z.ZodType>(option: T) => z.array(option).default([])

export const quizCountries = defineResource({
  key: "quiz-countries",
  collection: "quiz_countries",
  singular: "Quiz country",
  plural: "Quiz countries",
  description:
    "Countries the eligibility quiz can recommend, and who each one suits. Only these are recommended.",
  permission: "content.manage",
  schema: z.object({
    name: z.string().trim().min(2).max(60),
    studyLevels: z.array(answers.studyLevel).min(1, "Pick at least one study level"),
    academics: many(answers.academics),
    english: many(answers.english),
    budget: many(answers.budget),
    gap: many(answers.gap),
    priorities: many(answers.priority),
    highlights: stringList(3, 100).default([]),
    scholarshipNote: z.string().trim().max(160).default(""),
    dependentNote: z.string().trim().max(400).default(""),
    order: order().default(0),
    published: z.boolean().default(true),
  }),
  sections: [
    {
      title: "Country",
      fields: [
        { type: "text", name: "name", label: "Country", required: true, wide: true },
        { type: "number", name: "order", label: "Order (breaks ties)", min: 0 },
        { type: "boolean", name: "published", label: "Published" },
      ],
    },
    {
      title: "Entry and budget rules",
      description:
        "Tick the answers this country accepts. It is only offered for the ticked study levels; the more of the other answers match, the higher it ranks.",
      fields: [
        { type: "checkboxes", name: "studyLevels", label: "Study levels offered", options: answersTo("studyLevel"), required: true, wide: true },
        { type: "checkboxes", name: "academics", label: "Academic scores accepted", options: answersTo("academics"), wide: true },
        { type: "checkboxes", name: "english", label: "English status accepted", options: answersTo("english"), wide: true },
        { type: "checkboxes", name: "budget", label: "Budgets it fits", options: answersTo("budget"), wide: true },
        { type: "checkboxes", name: "gap", label: "Study gaps accepted", options: answersTo("gap"), wide: true },
        { type: "checkboxes", name: "priorities", label: "Strong choice for students who want", options: answersTo("priority"), wide: true },
      ],
    },
    {
      title: "What the student sees",
      fields: [
        { type: "list", name: "highlights", label: "Highlights", max: 3, wide: true },
        { type: "text", name: "scholarshipNote", label: "Scholarship note for strong academic scores", wide: true },
        { type: "textarea", name: "dependentNote", label: "Warning for students bringing a spouse", rows: 3, wide: true },
      ],
    },
  ],
  columns: [
    { name: "name", label: "Country", kind: "title" },
    { name: "order", label: "Order", kind: "number" },
    { name: "published", label: "Live", kind: "boolean" },
  ],
  titleField: "name",
  searchFields: ["name"],
  defaultSort: { order: 1, name: 1 },
  uniqueField: "name",
  cacheTags: ["quiz-countries"],
  defaults: {
    order: 0,
    published: true,
    studyLevels: [],
    academics: [],
    english: [],
    budget: [],
    gap: [],
    priorities: [],
    highlights: [],
    scholarshipNote: "",
    dependentNote: "",
  },
})
