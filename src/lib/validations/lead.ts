import { z } from "zod"

export const LEAD_COUNTRIES = [
  "Not sure yet",
  "USA",
  "United Kingdom",
  "New Zealand",
  "Cyprus",
  "Finland",
  "Australia",
  "Canada",
  "Germany",
  "Japan",
] as const

export const LEAD_STUDY_LEVELS = [
  "Undergraduate (Bachelor's)",
  "Postgraduate (Master's)",
  "PhD / Doctoral",
  "Diploma / Pathway",
] as const
export const GENERAL_INQUIRY_STUDY_LEVEL = "General enquiry" as const
export const STORED_LEAD_STUDY_LEVELS = [
  ...LEAD_STUDY_LEVELS,
  GENERAL_INQUIRY_STUDY_LEVEL,
] as const

export const ELIGIBILITY_INTAKES = [
  "Jan/Feb 2027",
  "May/June 2027",
  "Sept/Oct 2027",
] as const

export const LEAD_INTAKES = ["Not sure yet", ...ELIGIBILITY_INTAKES] as const

/** Consultation request from the marketing page. Phone is a Nepali number without +977. */
export const leadSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^\d{7,10}$/, "Enter a valid mobile number")),
  country: z.enum(LEAD_COUNTRIES, { message: "Pick a country" }),
  studyLevel: z.enum(LEAD_STUDY_LEVELS, { message: "Pick a study level" }),
  intake: z.enum(LEAD_INTAKES, { message: "Pick an intake" }).default("Not sure yet"),
})
export type LeadInput = z.input<typeof leadSchema>

/** Who is writing in, so staff can tell at a glance how to reply. */
export const LEAD_ENQUIRY_TYPES = [
  "New student",
  "Current student",
  "Partner or agent",
  "Other",
] as const

export const contactMessageSchema = z.object({
  enquiryType: z.enum(LEAD_ENQUIRY_TYPES, { message: "Pick one" }),
  fullName: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Enter a valid email address").max(254),
  phone: z
    .string()
    .trim()
    .max(32)
    .default("")
    .transform((value) => value.replace(/[^\d+]/g, ""))
    .refine((value) => !value || /^\+?\d{7,15}$/.test(value), {
      message: "Enter a valid phone number",
    }),
  subject: z.string().trim().min(3, "Please add a subject").max(120),
  message: z.string().trim().min(10, "Please add a little more detail").max(1800),
})
export type ContactMessageInput = z.infer<typeof contactMessageSchema>

export const eligibilityAnswersSchema = z.object({
  studyLevel: z.enum(["bachelor", "masters", "pathway"]),
  academics: z.enum(["high", "mid", "low", "awaiting"]),
  gap: z.enum(["fresh", "oneToThree", "overThree"]),
  english: z.enum(["high", "mid", "notTaken"]),
  budget: z.enum(["low", "moderate", "flexible"]),
  priority: z.enum(["affordable", "work", "spouse", "fast"]),
})

export const eligibilityLeadSchema = leadSchema
  .pick({ fullName: true, phone: true })
  .extend({
    intake: z.enum(ELIGIBILITY_INTAKES),
    answers: eligibilityAnswersSchema,
    company: z.string().max(120).optional(),
    source: z.enum(["website", "quiz-page", "facebook"]).optional(),
    hookQuestion: z.string().trim().max(200).optional(),
    hookAnswer: z.string().trim().max(140).optional(),
  })

export type EligibilityAnswers = z.infer<typeof eligibilityAnswersSchema>
export type EligibilityLeadInput = z.input<typeof eligibilityLeadSchema>

/** Pipeline stages a counsellor moves a lead through. */
export const LEAD_STATUSES = [
  "new",
  "contacted",
  "counselling",
  "applied",
  "enrolled",
  "lost",
] as const
export type LeadStatus = (typeof LEAD_STATUSES)[number]

export const LEAD_SOURCES = [
  "website",
  "quiz-page",
  "facebook",
  "contact",
  "whatsapp",
  "walk-in",
  "phone",
  "event",
  "referral",
] as const

export const leadNoteSchema = z.object({
  body: z.string().trim().min(1, "Write something").max(2000),
})

export const leadUpdateSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  assignedTo: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .nullable()
    .optional(),
})

/** Lead added by staff (walk-in, phone call...). Email optional. */
export const staffLeadSchema = leadSchema.extend({
  email: z
    .union([z.literal(""), z.email()])
    .transform((v) => v || null)
    .nullable()
    .default(null),
  source: z.enum(LEAD_SOURCES).default("walk-in"),
})
