import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose"

import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  STORED_LEAD_STUDY_LEVELS,
} from "@/lib/validations/lead"

export { LEAD_STATUSES }

const noteSchema = new Schema(
  {
    body: { type: String, required: true, maxlength: 2000 },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    // "note" = written by staff; "event" = automatic (status change, assignment).
    kind: { type: String, enum: ["note", "event"], default: "note" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

const leadSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, default: "", maxlength: 16 },
    email: { type: String, default: null },
    country: { type: String, required: true, maxlength: 60 },
    studyLevel: { type: String, enum: STORED_LEAD_STUDY_LEVELS, required: true },
    source: { type: String, enum: LEAD_SOURCES, default: "website" },
    intake: { type: String, default: "", maxlength: 40 },
    campaign: { type: String, default: "", maxlength: 200 },
    enquiryType: { type: String, default: "", maxlength: 40 },
    status: { type: String, enum: LEAD_STATUSES, default: "new", index: true },
    assignedTo: { type: String, default: null, index: true },
    assignedName: { type: String, default: null },
    notes: { type: [noteSchema], default: [] },
    lastActivityAt: { type: Date, default: Date.now },
    // Set to +7 days when status becomes "lost" or "enrolled" (converted); MongoDB TTL deletes it automatically.
    autoDeleteAt: { type: Date, default: null },
  },
  { timestamps: true }
)

const CLOSED_STATUSES = new Set<string>(["lost", "enrolled"])
const RETENTION_MS = 7 * 24 * 60 * 60 * 1000

leadSchema.pre("save", function syncAutoDeleteAt() {
  if (CLOSED_STATUSES.has(this.status)) {
    if (!this.autoDeleteAt || this.isModified("status")) {
      this.autoDeleteAt = new Date(Date.now() + RETENTION_MS)
    }
  } else if (this.autoDeleteAt) {
    this.autoDeleteAt = null
  }
})

leadSchema.index({ createdAt: -1 })
leadSchema.index({ autoDeleteAt: 1 }, { expireAfterSeconds: 0 })

export type LeadDoc = InferSchemaType<typeof leadSchema>

export const Lead: Model<LeadDoc> =
  (mongoose.models.Lead as Model<LeadDoc>) || mongoose.model<LeadDoc>("Lead", leadSchema)
