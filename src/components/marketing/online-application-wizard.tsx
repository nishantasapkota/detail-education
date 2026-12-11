"use client"

import { useState, useTransition } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  LoaderCircle,
  Trash2,
  UploadCloud,
} from "lucide-react"

import { withWhatsAppText } from "@/lib/whatsapp"
import { trackLead } from "@/lib/track"
import {
  APPLICATION_DOCUMENT_EXTENSIONS,
  APPLICATION_DOCUMENT_MAX_BYTES,
  APPLICATION_DOCUMENT_SLOTS,
  type ApplicationDocument,
  type ApplicationDocumentSlotId,
} from "@/lib/validations/application"
import type { UploadTarget } from "@/lib/validations/upload"
import type { ApiResponse } from "@/types/api"

type Props = {
  whatsappUrl: string
}

const STEPS = [
  { id: 0, label: "Personal", subtitle: "Basic profile and contact details" },
  { id: 1, label: "Academic", subtitle: "Qualification and test records" },
  { id: 2, label: "Targets", subtitle: "Study plan and destination choices" },
  { id: 3, label: "Documents", subtitle: "Upload and submit application" },
] as const

type FormState = {
  fullName: string
  contact: string
  email: string
  address: string
  lastAcademicQualification: string
  academicScores: string
  englishTest: string
  englishScores: string
  passedYear: string
  yearIntake: string
  interestedCountry: string
  university: string
  intake: string
  interestedCourse: string
  company: string
}

const INITIAL_FORM: FormState = {
  fullName: "",
  contact: "",
  email: "",
  address: "",
  lastAcademicQualification: "",
  academicScores: "",
  englishTest: "",
  englishScores: "",
  passedYear: "",
  yearIntake: "",
  interestedCountry: "",
  university: "",
  intake: "",
  interestedCourse: "",
  company: "",
}

type UploadSlotStatus = {
  uploading: boolean
  progress: number
  error: string | null
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getFileExtension(name: string) {
  const dot = name.lastIndexOf(".")
  return dot >= 0 ? name.slice(dot).toLowerCase() : ""
}

function isImageExtension(ext: string) {
  return ext === ".jpg" || ext === ".jpeg" || ext === ".png" || ext === ".webp"
}

type CloudinaryUploadJson = {
  public_id: string
  secure_url: string
  format?: string
  bytes?: number
  error?: { message: string }
}

async function uploadApplicationFile(
  file: File,
  slot: ApplicationDocumentSlotId,
  label: string,
  onProgress: (percent: number) => void
): Promise<ApplicationDocument> {
  const ext = getFileExtension(file.name)
  if (
    !(APPLICATION_DOCUMENT_EXTENSIONS as readonly string[]).includes(ext)
  ) {
    throw new Error("Unsupported file type. Upload PDF, DOC, DOCX, JPG, PNG, or WebP.")
  }
  if (file.size > APPLICATION_DOCUMENT_MAX_BYTES) {
    throw new Error("File is too large. Maximum size is 25 MB.")
  }

  const signRes = await fetch("/api/applications/upload-sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slot }),
  })
  const signJson = (await signRes.json()) as ApiResponse<
    UploadTarget & { deliveryType: "authenticated" }
  >
  if (!signRes.ok || !signJson.success) {
    throw new Error(
      !signJson.success ? signJson.error.message : "Could not prepare upload."
    )
  }

  const target = signJson.data
  const resourceType: "raw" | "image" = isImageExtension(ext) ? "image" : "raw"
  const formData = new FormData()
  formData.append("file", file)
  formData.append("api_key", target.apiKey)
  formData.append("timestamp", String(target.timestamp))
  formData.append("signature", target.signature)
  formData.append("folder", target.folder)
  formData.append("type", target.deliveryType)

  const endpoint = `https://api.cloudinary.com/v1_1/${target.cloudName}/${resourceType}/upload`

  const uploaded = await new Promise<CloudinaryUploadJson>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", endpoint)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText) as CloudinaryUploadJson
        if (xhr.status < 200 || xhr.status >= 300) {
          reject(new Error(json.error?.message ?? "Upload to Cloudinary failed."))
          return
        }
        resolve(json)
      } catch {
        reject(new Error("Unexpected response from upload server."))
      }
    }
    xhr.onerror = () => reject(new Error("Network error while uploading file."))
    xhr.send(formData)
  })

  return {
    slot,
    label,
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
    resourceType,
    deliveryType: target.deliveryType,
    originalName: file.name,
    format: uploaded.format || ext.replace(/^\./, ""),
    bytes: typeof uploaded.bytes === "number" ? uploaded.bytes : file.size,
  }
}

export function OnlineApplicationWizard({ whatsappUrl }: Props) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [documents, setDocuments] = useState<
    Partial<Record<ApplicationDocumentSlotId, ApplicationDocument>>
  >({})
  const [slotStatus, setSlotStatus] = useState<
    Partial<Record<ApplicationDocumentSlotId, UploadSlotStatus>>
  >({})
  const [dragOverSlot, setDragOverSlot] = useState<ApplicationDocumentSlotId | null>(null)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [submittedId, setSubmittedId] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const uploadedCount = Object.values(documents).filter(Boolean).length
  const anyUploading = Object.values(slotStatus).some((s) => s?.uploading)

  const updateField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setError("")
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const validateStep1 = () => {
    const errs: Record<string, string[]> = {}
    if (form.fullName.trim().length < 2) {
      errs.fullName = ["Please enter your full name"]
    }
    if (form.contact.trim().length < 7) {
      errs.contact = ["Please enter a valid contact number"]
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = ["Please enter a valid email address"]
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs)
      setError("Please fill in the required personal details before continuing.")
      return false
    }
    setFieldErrors({})
    setError("")
    return true
  }

  const goToStep = (targetStep: number) => {
    if (targetStep > 0 && step === 0 && !validateStep1()) return
    setError("")
    setStep(targetStep)
  }

  const handleFileSelect = async (
    slot: ApplicationDocumentSlotId,
    label: string,
    file: File | undefined
  ) => {
    if (!file) return
    setSlotStatus((prev) => ({
      ...prev,
      [slot]: { uploading: true, progress: 5, error: null },
    }))
    try {
      const doc = await uploadApplicationFile(file, slot, label, (progress) => {
        setSlotStatus((prev) => ({
          ...prev,
          [slot]: { uploading: true, progress, error: null },
        }))
      })
      setDocuments((prev) => ({ ...prev, [slot]: doc }))
      setSlotStatus((prev) => ({
        ...prev,
        [slot]: { uploading: false, progress: 100, error: null },
      }))
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed"
      setSlotStatus((prev) => ({
        ...prev,
        [slot]: { uploading: false, progress: 0, error: message },
      }))
    }
  }

  const removeDocument = (slot: ApplicationDocumentSlotId) => {
    setDocuments((prev) => {
      const next = { ...prev }
      delete next[slot]
      return next
    })
    setSlotStatus((prev) => {
      const next = { ...prev }
      delete next[slot]
      return next
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (step < STEPS.length - 1) {
      goToStep(step + 1)
      return
    }
    if (!validateStep1()) {
      setStep(0)
      return
    }
    if (anyUploading) {
      setError("Please wait for all files to finish uploading before submitting.")
      return
    }

    setError("")
    setFieldErrors({})

    const docList = Object.values(documents).filter(
      (doc): doc is ApplicationDocument => Boolean(doc)
    )

    startTransition(async () => {
      try {
        const res = await fetch("/api/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, documents: docList }),
        })
        const json = (await res.json()) as ApiResponse<{ id: string }>
        if (!res.ok || !json.success) {
          if (!json.success) {
            setError(json.error.message)
            setFieldErrors(json.error.fieldErrors ?? {})
            if (
              json.error.fieldErrors?.fullName ||
              json.error.fieldErrors?.contact ||
              json.error.fieldErrors?.email
            ) {
              setStep(0)
            }
          } else {
            setError("We couldn’t submit your application. Please try again.")
          }
          return
        }
        setSubmittedId(json.data.id)
        trackLead("online-application")
      } catch {
        setError("We couldn’t connect to submit your application. Please try again.")
      }
    })
  }

  const resetAll = () => {
    setStep(0)
    setForm(INITIAL_FORM)
    setDocuments({})
    setSlotStatus({})
    setError("")
    setFieldErrors({})
    setSubmittedId(null)
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-brand-border bg-white px-4 text-sm text-brand-charcoal placeholder:text-brand-muted/65 transition outline-none focus-visible:border-brand-forest focus-visible:ring-2 focus-visible:ring-brand-gold"

  if (submittedId) {
    const waMessage = `Hi, I just submitted my online application (${form.fullName}).${form.interestedCountry ? ` Interested country: ${form.interestedCountry}.` : ""} Could you review my profile?`
    const waHref =
      withWhatsAppText(whatsappUrl, waMessage)

    return (
      <section className="bg-brand-cream/60 py-14 lg:py-20">
        <div className="mx-auto max-w-2xl px-6">
          <div className="overflow-hidden rounded-3xl border border-brand-border bg-white p-8 shadow-sm sm:p-10">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-mint text-brand-forest">
              <CheckCircle2 aria-hidden className="size-7" />
            </div>
            <p className="mt-6 text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              Application received
            </p>
            <h2 className="mt-2 font-serif text-3xl text-brand-forest sm:text-4xl">
              Thank you, {form.fullName.split(" ")[0]}.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-muted">
              Your online application and {uploadedCount} uploaded document
              {uploadedCount === 1 ? "" : "s"} have been received by our counselling
              team. We will review your details and reach out shortly.
            </p>

            <div className="mt-6 rounded-2xl border border-brand-border bg-brand-cream/70 p-4 text-xs text-brand-muted">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>Reference ID</span>
                <span className="font-mono font-semibold text-brand-forest">
                  {submittedId}
                </span>
              </div>
              {form.interestedCountry && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-2">
                  <span>Preferred destination</span>
                  <span className="font-medium text-brand-charcoal">
                    {form.interestedCountry}
                  </span>
                </div>
              )}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-2">
                <span>Documents attached</span>
                <span className="font-medium text-brand-charcoal">
                  {uploadedCount} / {APPLICATION_DOCUMENT_SLOTS.length}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#14845b] px-6 text-sm font-semibold text-white transition hover:bg-[#0f704c]"
              >
                Message a counsellor on WhatsApp
                <ArrowRight aria-hidden className="size-4" />
              </a>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full border border-brand-border px-6 text-sm font-semibold text-brand-forest transition hover:bg-brand-cream"
              >
                Submit another
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-brand-cream/55 py-12 lg:py-16">
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:px-12">
        {/* 4-Step Wizard */}
        <div className="overflow-hidden rounded-3xl border border-brand-border bg-white shadow-[0_18px_50px_-32px_rgb(13_39_31/0.25)]">
          {/* Wizard Top Bar */}
          <div className="border-b border-brand-border bg-brand-forest px-6 py-5 text-white sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-brand-gold uppercase">
                  Step {step + 1} of {STEPS.length}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-white">
                  {STEPS[step].subtitle}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-emerald-50">
                <FileText aria-hidden className="size-3.5 text-brand-gold" />
                {uploadedCount} / {APPLICATION_DOCUMENT_SLOTS.length} files uploaded
              </span>
            </div>

            {/* Clickable Step Tabs */}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STEPS.map((item) => {
                const active = step === item.id
                const done = item.id < step
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToStep(item.id)}
                    className={
                      "flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition " +
                      (active
                        ? "border-brand-gold bg-brand-gold text-brand-forest"
                        : done
                          ? "border-white/20 bg-white/10 text-white hover:bg-white/15"
                          : "border-white/10 bg-white/5 text-emerald-100/75 hover:bg-white/10 hover:text-white")
                    }
                  >
                    <span
                      className={
                        "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold " +
                        (active
                          ? "bg-brand-forest text-white"
                          : done
                            ? "bg-brand-gold text-brand-forest"
                            : "bg-white/15 text-white")
                      }
                    >
                      {done ? <Check aria-hidden className="size-3" /> : item.id + 1}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8">
            {/* Honeypot */}
            <div className="sr-only" aria-hidden>
              <label htmlFor="app-company">Company</label>
              <input
                id="app-company"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={form.company}
                onChange={(e) => updateField("company", e.currentTarget.value)}
              />
            </div>

            {/* STEP 1: PERSONAL */}
            {step === 0 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="app-fullName"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="app-fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.fullName}
                    onChange={(e) => updateField("fullName", e.currentTarget.value)}
                    aria-invalid={!!fieldErrors.fullName || undefined}
                    placeholder="e.g. Aarav Sharma"
                    className={inputClass}
                  />
                  {fieldErrors.fullName?.[0] && (
                    <p className="mt-1 text-xs text-red-700">
                      {fieldErrors.fullName[0]}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="app-contact"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Contact Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="app-contact"
                    name="contact"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={form.contact}
                    onChange={(e) => updateField("contact", e.currentTarget.value)}
                    aria-invalid={!!fieldErrors.contact || undefined}
                    placeholder="e.g. +977 9800000000"
                    className={inputClass}
                  />
                  {fieldErrors.contact?.[0] && (
                    <p className="mt-1 text-xs text-red-700">
                      {fieldErrors.contact[0]}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="app-email"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="app-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField("email", e.currentTarget.value)}
                    aria-invalid={!!fieldErrors.email || undefined}
                    placeholder="e.g. name@example.com"
                    className={inputClass}
                  />
                  {fieldErrors.email?.[0] && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.email[0]}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="app-address"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Address
                  </label>
                  <input
                    id="app-address"
                    name="address"
                    type="text"
                    autoComplete="street-address"
                    value={form.address}
                    onChange={(e) => updateField("address", e.currentTarget.value)}
                    placeholder="e.g. Kathmandu, Nepal"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* STEP 2: ACADEMIC */}
            {step === 1 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="app-lastAcademicQualification"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Last Academic Qualification
                  </label>
                  <input
                    id="app-lastAcademicQualification"
                    name="lastAcademicQualification"
                    type="text"
                    value={form.lastAcademicQualification}
                    onChange={(e) =>
                      updateField("lastAcademicQualification", e.currentTarget.value)
                    }
                    placeholder="e.g. Bachelor in CS"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-academicScores"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Academic Score (GPA / %)
                  </label>
                  <input
                    id="app-academicScores"
                    name="academicScores"
                    type="text"
                    value={form.academicScores}
                    onChange={(e) => updateField("academicScores", e.currentTarget.value)}
                    placeholder="e.g. 3.6 / 82%"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-englishTest"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    English Test
                  </label>
                  <input
                    id="app-englishTest"
                    name="englishTest"
                    type="text"
                    value={form.englishTest}
                    onChange={(e) => updateField("englishTest", e.currentTarget.value)}
                    placeholder="e.g. IELTS / PTE"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-englishScores"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    English Score
                  </label>
                  <input
                    id="app-englishScores"
                    name="englishScores"
                    type="text"
                    value={form.englishScores}
                    onChange={(e) => updateField("englishScores", e.currentTarget.value)}
                    placeholder="e.g. IELTS 7.0"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-passedYear"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Passed Year
                  </label>
                  <input
                    id="app-passedYear"
                    name="passedYear"
                    type="text"
                    value={form.passedYear}
                    onChange={(e) => updateField("passedYear", e.currentTarget.value)}
                    placeholder="e.g. 2024"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-yearIntake"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Planned Intake Year
                  </label>
                  <input
                    id="app-yearIntake"
                    name="yearIntake"
                    type="text"
                    value={form.yearIntake}
                    onChange={(e) => updateField("yearIntake", e.currentTarget.value)}
                    placeholder="e.g. 2027"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* STEP 3: TARGETS */}
            {step === 2 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="app-interestedCountry"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Interested Country
                  </label>
                  <input
                    id="app-interestedCountry"
                    name="interestedCountry"
                    type="text"
                    value={form.interestedCountry}
                    onChange={(e) =>
                      updateField("interestedCountry", e.currentTarget.value)
                    }
                    placeholder="e.g. United Kingdom"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-university"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Preferred University
                  </label>
                  <input
                    id="app-university"
                    name="university"
                    type="text"
                    value={form.university}
                    onChange={(e) => updateField("university", e.currentTarget.value)}
                    placeholder="e.g. University of Manchester"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-intake"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Target Intake
                  </label>
                  <input
                    id="app-intake"
                    name="intake"
                    type="text"
                    value={form.intake}
                    onChange={(e) => updateField("intake", e.currentTarget.value)}
                    placeholder="e.g. September 2027"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-interestedCourse"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Interested Course
                  </label>
                  <input
                    id="app-interestedCourse"
                    name="interestedCourse"
                    type="text"
                    value={form.interestedCourse}
                    onChange={(e) =>
                      updateField("interestedCourse", e.currentTarget.value)
                    }
                    placeholder="e.g. MSc Data Science"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* STEP 4: DOCUMENTS */}
            {step === 3 && (
              <div>
                <p className="mb-5 text-sm leading-relaxed text-brand-muted">
                  Upload relevant academic and identity documents. You can submit the
                  form even if some files are pending.
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  {APPLICATION_DOCUMENT_SLOTS.map((slot) => {
                    const uploaded = documents[slot.id]
                    const status = slotStatus[slot.id]
                    const isDragOver = dragOverSlot === slot.id

                    return (
                      <div
                        key={slot.id}
                        onDragOver={(e) => {
                          e.preventDefault()
                          setDragOverSlot(slot.id)
                        }}
                        onDragLeave={() => setDragOverSlot(null)}
                        onDrop={(e) => {
                          e.preventDefault()
                          setDragOverSlot(null)
                          const dropped = e.dataTransfer.files?.[0]
                          void handleFileSelect(slot.id, slot.label, dropped)
                        }}
                        className={
                          "rounded-2xl border p-4 transition " +
                          (isDragOver
                            ? "border-brand-forest bg-brand-mint/60"
                            : uploaded
                              ? "border-brand-forest/35 bg-brand-mint/35"
                              : "border-dashed border-brand-border bg-brand-cream/45 hover:border-brand-gold")
                        }
                      >
                        <div className="flex items-start justify-between gap-2">
                          <label
                            htmlFor={`doc-${slot.id}`}
                            className="text-xs font-semibold text-brand-forest"
                          >
                            {slot.label}
                          </label>
                          {uploaded && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand-forest/10 px-2 py-0.5 text-[10px] font-semibold text-brand-forest">
                              <Check aria-hidden className="size-3" />
                              Uploaded
                            </span>
                          )}
                        </div>

                        {status?.uploading ? (
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-xs text-brand-muted">
                              <span className="inline-flex items-center gap-1.5">
                                <LoaderCircle
                                  aria-hidden
                                  className="size-3.5 animate-spin text-brand-forest"
                                />
                                Uploading…
                              </span>
                              <span className="font-mono">{status.progress}%</span>
                            </div>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-border">
                              <div
                                className="h-full rounded-full bg-brand-forest transition-all duration-200"
                                style={{ width: `${status.progress}%` }}
                              />
                            </div>
                          </div>
                        ) : uploaded ? (
                          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-brand-border bg-white px-3 py-2">
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-brand-charcoal">
                                {uploaded.originalName}
                              </p>
                              <p className="text-[11px] text-brand-muted">
                                {uploaded.format.toUpperCase()} ·{" "}
                                {formatBytes(uploaded.bytes)}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => removeDocument(slot.id)}
                                aria-label={`Remove ${slot.label}`}
                                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-brand-muted transition hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 aria-hidden className="size-3.5" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label
                            htmlFor={`doc-${slot.id}`}
                            className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl bg-white/80 px-3 py-3 text-xs text-brand-muted transition hover:bg-white"
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-cream text-brand-forest">
                              <UploadCloud aria-hidden className="size-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block font-semibold text-brand-charcoal">
                                Drop file or click to upload
                              </span>
                              <span className="mt-0.5 block text-[11px] text-brand-muted">
                                PDF, DOC, DOCX, JPG, PNG up to 25MB
                              </span>
                            </span>
                            <input
                              id={`doc-${slot.id}`}
                              type="file"
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.currentTarget.files?.[0]
                                e.currentTarget.value = ""
                                void handleFileSelect(slot.id, slot.label, file)
                              }}
                            />
                          </label>
                        )}

                        {status?.error && (
                          <p role="alert" className="mt-2 text-xs text-red-700">
                            {status.error}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="mt-5 text-sm font-medium text-red-700">
                {error}
              </p>
            )}

            {/* Footer Controls */}
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-brand-border pt-6">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => {
                  setError("")
                  setStep((current) => Math.max(0, current - 1))
                }}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-brand-border px-5 text-sm font-semibold text-brand-forest transition hover:bg-brand-cream disabled:pointer-events-none disabled:opacity-40"
              >
                <ArrowLeft aria-hidden className="size-4" />
                Back
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  key="next-step"
                  type="button"
                  onClick={() => goToStep(step + 1)}
                  className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-brand-forest px-7 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-forest-dark active:scale-[0.99]"
                >
                  Continue
                  <ArrowRight aria-hidden className="size-4" />
                </button>
              ) : (
                <button
                  key="submit-application"
                  type="submit"
                  disabled={pending || anyUploading}
                  className="btn-sheen inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-brand-forest px-7 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-forest-dark active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
                >
                  {pending ? (
                    <>
                      <LoaderCircle aria-hidden className="size-4 animate-spin" />
                      Submitting application…
                    </>
                  ) : anyUploading ? (
                    <>
                      <LoaderCircle aria-hidden className="size-4 animate-spin" />
                      Finishing uploads…
                    </>
                  ) : (
                    <>
                      Submit Application
                      <ArrowRight aria-hidden className="size-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Complementary Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-28">
          <div className="rounded-3xl border border-brand-border bg-white p-6">
            <h3 className="font-serif text-xl text-brand-forest">Application Notes</h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-brand-muted">
              <li className="flex gap-2.5">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-forest" />
                Keep your contact details accurate for follow-up.
              </li>
              <li className="flex gap-2.5">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-forest" />
                Upload documents in clear and readable format.
              </li>
              <li className="flex gap-2.5">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-forest" />
                After submission, our team will review and contact you.
              </li>
            </ul>
          </div>

          <div className="rounded-3xl bg-brand-forest p-6 text-white">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-brand-gold uppercase">
              Need help?
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/85">
              If you are unsure about course or destination, submit anyway and our
              counsellor will guide your next steps.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-gold px-4 text-xs font-semibold text-brand-forest transition hover:bg-brand-gold-hover"
            >
              Chat on WhatsApp
              <ArrowRight aria-hidden className="size-3.5" />
            </a>
          </div>
        </aside>
      </div>
    </section>
  )
}
