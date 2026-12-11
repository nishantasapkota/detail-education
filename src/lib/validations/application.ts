import { z } from "zod"

export const APPLICATION_DOCUMENT_SLOTS = [
  { id: "masterDegree", label: "Master Degree Certificate" },
  { id: "bachelorDegree", label: "Bachelors Degree Certificate" },
  { id: "diploma", label: "Diploma" },
  { id: "grade12", label: "Grade 12 Certificate" },
  { id: "cv", label: "CV" },
  { id: "passport", label: "Passport" },
  { id: "ielts", label: "IELTS" },
  { id: "oxfordEllt", label: "Oxford (ELLT) English" },
  { id: "others", label: "Others" },
] as const

export type ApplicationDocumentSlotId = (typeof APPLICATION_DOCUMENT_SLOTS)[number]["id"]

export const APPLICATION_DOCUMENT_SLOT_IDS = APPLICATION_DOCUMENT_SLOTS.map(
  (s) => s.id
) as [ApplicationDocumentSlotId, ...ApplicationDocumentSlotId[]]

export const APPLICATION_DOCUMENT_MAX_BYTES = 25 * 1024 * 1024 // 25 MB

export const APPLICATION_DOCUMENT_EXTENSIONS = [
  ".pdf",
  ".doc",
  ".docx",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const

export const APPLICATION_STATUSES = [
  "new",
  "reviewing",
  "shortlisted",
  "submitted",
  "enrolled",
  "rejected",
] as const

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

const optionalField = (max: number) => z.string().trim().max(max).default("")

export const applicationDocumentSchema = z.object({
  slot: z.enum(APPLICATION_DOCUMENT_SLOT_IDS),
  label: z.string().trim().min(1).max(80),
  url: z.url("Invalid document URL").max(600),
  publicId: z.string().trim().min(1).max(300),
  resourceType: z.enum(["raw", "image"]),
  deliveryType: z.enum(["upload", "authenticated"]).default("upload"),
  originalName: z.string().trim().min(1).max(200),
  format: z.string().trim().max(20).default(""),
  bytes: z.number().int().min(0).max(APPLICATION_DOCUMENT_MAX_BYTES).default(0),
})

export type ApplicationDocument = z.infer<typeof applicationDocumentSchema>

export const signApplicationUploadSchema = z.object({
  slot: z.enum(APPLICATION_DOCUMENT_SLOT_IDS),
})

export const onlineApplicationSchema = z.object({
  // Step 1 — Personal
  fullName: z.string().trim().min(2, "Please enter your full name").max(100),
  contact: z
    .string()
    .trim()
    .min(7, "Please enter a valid contact number")
    .max(32),
  email: z.string().trim().email("Please enter a valid email address").max(254),
  address: optionalField(200),

  // Step 2 — Academic
  lastAcademicQualification: optionalField(140),
  academicScores: optionalField(80),
  englishTest: optionalField(80),
  englishScores: optionalField(80),
  passedYear: optionalField(20),
  yearIntake: optionalField(40),

  // Step 3 — Targets
  interestedCountry: optionalField(100),
  university: optionalField(160),
  intake: optionalField(80),
  interestedCourse: optionalField(160),

  // Step 4 — Documents (Cloudinary URLs & metadata only)
  documents: z.array(applicationDocumentSchema).max(9).default([]),

  // Honeypot
  company: z.string().max(120).optional(),
})

export type OnlineApplicationInput = z.input<typeof onlineApplicationSchema>

export const applicationUpdateSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  assignedTo: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .nullable()
    .optional(),
})

export const applicationNoteSchema = z.object({
  body: z.string().trim().min(1, "Write something").max(2000),
})
