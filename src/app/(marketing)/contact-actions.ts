"use server"

import { z } from "zod"

import { runAction } from "@/lib/api/action"
import type { FieldErrors } from "@/lib/api/errors"
import { readCampaign } from "@/lib/attribution.server"
import { assertRateLimit } from "@/lib/api/rate-limit"
import { contactMessageSchema } from "@/lib/validations/lead"
import { createContactLead } from "@/services/lead.service"

export type ContactMessageState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | {
      status: "error"
      message: string
      fieldErrors?: FieldErrors
      values: Record<string, string>
    }

const str = (formData: FormData, key: string) => {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}

export async function submitContactMessage(
  _previous: ContactMessageState,
  formData: FormData
): Promise<ContactMessageState> {
  if (str(formData, "company")) return { status: "success", message: "Thank you!" }

  const raw = {
    fullName: str(formData, "fullName"),
    email: str(formData, "email"),
    phone: str(formData, "phone"),
    enquiryType: str(formData, "enquiryType"),
    subject: str(formData, "subject"),
    message: str(formData, "message"),
  }
  const parsed = contactMessageSchema.safeParse(raw)

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors as FieldErrors,
      values: raw,
    }
  }

  await assertRateLimit("contact:" + parsed.data.email.toLowerCase())
  const campaign = await readCampaign()
  const result = await runAction(() => createContactLead(parsed.data, campaign))
  if (!result.success) {
    return { status: "error", message: result.error.message, values: raw }
  }

  return {
    status: "success",
    message:
      "Thank you, " +
      parsed.data.fullName.split(" ")[0] +
      ". Your message has been sent.",
  }
}
