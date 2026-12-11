import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose"

/** One browser that a staff member has turned notifications on for. */
const pushSubscriptionSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    endpoint: { type: String, required: true, unique: true, maxlength: 600 },
    keys: {
      p256dh: { type: String, required: true, maxlength: 200 },
      auth: { type: String, required: true, maxlength: 100 },
    },
  },
  { timestamps: true, collection: "push_subscriptions" }
)

export type PushSubscriptionDoc = InferSchemaType<typeof pushSubscriptionSchema>

export const PushSubscription: Model<PushSubscriptionDoc> =
  (mongoose.models.PushSubscription as Model<PushSubscriptionDoc>) ||
  mongoose.model<PushSubscriptionDoc>("PushSubscription", pushSubscriptionSchema)
