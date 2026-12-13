"use client"

import { useActionState, useEffect, useRef } from "react"
import { toast } from "sonner"

import { trackLead } from "@/lib/track"
import { LEAD_ENQUIRY_TYPES } from "@/lib/validations/lead"
import {
  submitContactMessage,
  type ContactMessageState,
} from "@/app/(marketing)/contact-actions"
import { cn } from "@/lib/utils"

const field =
  "w-full rounded-xl border border-brand-border bg-brand-cream/35 px-4 py-3.5 text-sm text-brand-charcoal transition-colors placeholder:text-brand-muted/70 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/40 focus:outline-none aria-invalid:border-red-500 aria-invalid:ring-2 aria-invalid:ring-red-500/20"
const label = "mb-1.5 block text-xs font-semibold text-brand-forest"
const initial: ContactMessageState = { status: "idle" }

export function ContactMessageForm() {
  const [state, action, pending] = useActionState(submitContactMessage, initial)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.status === "success") {
      toast.success(state.message)
      trackLead("contact")
      formRef.current?.reset()
    } else if (state.status === "error" && !state.fieldErrors) {
      toast.error(state.message)
    }
  }, [state])

  const errors = state.status === "error" ? state.fieldErrors : undefined
  const values = state.status === "error" ? state.values : undefined
  const error = (name: string) => errors?.[name]?.[0]

  return (
    <form ref={formRef} action={action} className="max-w-3xl space-y-4" noValidate>
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-fullName" className={label}>
            Your name
          </label>
          <input
            id="contact-fullName"
            name="fullName"
            autoComplete="name"
            placeholder="Full name"
            required
            defaultValue={values?.fullName}
            aria-invalid={!!error("fullName") || undefined}
            aria-describedby={error("fullName") ? "contact-fullName-error" : undefined}
            className={field}
          />
          {error("fullName") && (
            <p id="contact-fullName-error" className="mt-1 text-xs text-red-700">
              {error("fullName")}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className={label}>
            Email address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            defaultValue={values?.email}
            aria-invalid={!!error("email") || undefined}
            aria-describedby={error("email") ? "contact-email-error" : undefined}
            className={field}
          />
          {error("email") && (
            <p id="contact-email-error" className="mt-1 text-xs text-red-700">
              {error("email")}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-phone" className={label}>
          Phone number <span className="text-emerald-100/60">(optional)</span>
        </label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+977 98XXXXXXXX"
          defaultValue={values?.phone}
          aria-invalid={!!error("phone") || undefined}
          aria-describedby={error("phone") ? "contact-phone-error" : undefined}
          className={field}
        />
        {error("phone") && (
          <p id="contact-phone-error" className="mt-1 text-xs text-red-700">
            {error("phone")}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="contact-enquiryType" className={label}>
          I am a
        </label>
        <select
          id="contact-enquiryType"
          name="enquiryType"
          required
          defaultValue={values?.enquiryType ?? LEAD_ENQUIRY_TYPES[0]}
          aria-invalid={!!error("enquiryType") || undefined}
          aria-describedby={error("enquiryType") ? "contact-enquiryType-error" : undefined}
          className={field}
        >
          {LEAD_ENQUIRY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {error("enquiryType") && (
          <p id="contact-enquiryType-error" className="mt-1 text-xs text-red-700">
            {error("enquiryType")}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="contact-subject" className={label}>
          Subject
        </label>
        <input
          id="contact-subject"
          name="subject"
          placeholder="What can we help with?"
          required
          defaultValue={values?.subject}
          aria-invalid={!!error("subject") || undefined}
          aria-describedby={error("subject") ? "contact-subject-error" : undefined}
          className={field}
        />
        {error("subject") && (
          <p id="contact-subject-error" className="mt-1 text-xs text-red-700">
            {error("subject")}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="contact-message" className={label}>
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          placeholder="Write your message"
          required
          defaultValue={values?.message}
          aria-invalid={!!error("message") || undefined}
          aria-describedby={error("message") ? "contact-message-error" : undefined}
          className={cn(field, "resize-y")}
        />
        {error("message") && (
          <p id="contact-message-error" className="mt-1 text-xs text-red-700">
            {error("message")}
          </p>
        )}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={pending}
          className="btn-sheen w-full rounded-lg bg-brand-gold px-6 py-3.5 text-sm font-semibold tracking-wide text-brand-forest shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-gold-hover hover:shadow-lg active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70"
        >
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>
      <p aria-live="polite" className="pt-1 text-xs leading-relaxed text-brand-muted">
        {state.status === "success"
          ? state.message
          : "We’ll use your details only to respond to your message."}
      </p>
    </form>
  )
}
