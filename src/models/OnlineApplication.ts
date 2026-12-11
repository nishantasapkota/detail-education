import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose"

import {
  APPLICATION_DOCUMENT_SLOT_IDS,
  APPLICATION_STATUSES,
} from "@/lib/validations/application"

export { APPLICATION_STATUSES }

const documentSchema = new Schema(
  {
    slot: { type: String, enum: APPLICATION_DOCUMENT_SLOT_IDS, required: true },
    label: { type: String, required: true, maxlength: 80 },
    url: { type: String, required: true, maxlength: 600 },
    publicId: { type: String, required: true, maxlength: 300 },
    resourceType: { type: String, enum: ["raw", "image"], default: "raw" },
    deliveryType: { type: String, enum: ["upload", "authenticated"], default: "upload" },
    originalName: { type: String, required: true, maxlength: 200 },
    format: { type: String, default: "", maxlength: 20 },
    bytes: { type: Number, default: 0 },
  },
  { _id: false }
)

const noteSchema = new Schema(
  {
    body: { type: String, required: true, maxlength: 2000 },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    kind: { type: String, enum: ["note", "event"], default: "note" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

const onlineApplicationSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    contact: { type: String, required: true, trim: true, maxlength: 32 },
    email: { type: String, required: true, trim: true, maxlength: 254 },
    address: { type: String, default: "", trim: true, maxlength: 200 },

    lastAcademicQualification: { type: String, default: "", trim: true, maxlength: 140 },
    academicScores: { type: String, default: "", trim: true, maxlength: 80 },
    englishTest: { type: String, default: "", trim: true, maxlength: 80 },
    englishScores: { type: String, default: "", trim: true, maxlength: 80 },
    passedYear: { type: String, default: "", trim: true, maxlength: 20 },
    yearIntake: { type: String, default: "", trim: true, maxlength: 40 },

    interestedCountry: { type: String, default: "", trim: true, maxlength: 100 },
    university: { type: String, default: "", trim: true, maxlength: 160 },
    intake: { type: String, default: "", trim: true, maxlength: 80 },
    interestedCourse: { type: String, default: "", trim: true, maxlength: 160 },

    documents: { type: [documentSchema], default: [] },
    campaign: { type: String, default: "", maxlength: 200 },

    status: { type: String, enum: APPLICATION_STATUSES, default: "new", index: true },
    assignedTo: { type: String, default: null, index: true },
    assignedName: { type: String, default: null },
    notes: { type: [noteSchema], default: [] },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: "online_applications" }
)

onlineApplicationSchema.index({ createdAt: -1 })

export type OnlineApplicationDoc = InferSchemaType<typeof onlineApplicationSchema>

export const OnlineApplication: Model<OnlineApplicationDoc> =
  (mongoose.models.OnlineApplication as Model<OnlineApplicationDoc>) ||
  mongoose.model<OnlineApplicationDoc>("OnlineApplication", onlineApplicationSchema)
