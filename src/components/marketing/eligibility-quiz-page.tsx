"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react"

import { withWhatsAppText } from "@/lib/whatsapp"
import { trackLead } from "@/lib/track"
import { ELIGIBILITY_QUESTIONS, type EligibilityMatch } from "@/lib/eligibility-quiz"
import { ELIGIBILITY_INTAKES, type EligibilityAnswers } from "@/lib/validations/lead"
import type { EligibilityQuizContent } from "@/services/content.service"
import type { ApiResponse } from "@/types/api"

type Props = {
  content: EligibilityQuizContent
  whatsappUrl: string
}

type Phase = "hook" | "quiz" | "capture" | "result"

function detectLeadSource(): "facebook" | "quiz-page" {
  if (typeof window === "undefined") return "quiz-page"
  const params = new URLSearchParams(window.location.search)
  const utmSource = (params.get("utm_source") ?? "").toLowerCase()
  if (
    params.has("fbclid") ||
    utmSource.includes("facebook") ||
    utmSource === "fb" ||
    utmSource === "ig" ||
    utmSource.includes("instagram") ||
    document.referrer.toLowerCase().includes("facebook.com") ||
    document.referrer.toLowerCase().includes("fb.com")
  ) {
    return "facebook"
  }
  return "quiz-page"
}

export function EligibilityQuizPageClient({ content, whatsappUrl }: Props) {
  const hasHook = content.hookEnabled && content.hookOptions.length >= 2

  const [phase, setPhase] = useState<Phase>(hasHook ? "hook" : "quiz")
  const [selectedHookIndex, setSelectedHookIndex] = useState<number | null>(null)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<EligibilityAnswers>>({})
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [intake, setIntake] = useState<(typeof ELIGIBILITY_INTAKES)[number]>(
    ELIGIBILITY_INTAKES[0]
  )
  const [company, setCompany] = useState("")
  const [result, setResult] = useState<EligibilityMatch | null>(null)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [pending, startTransition] = useTransition()
  const [leadSource, setLeadSource] = useState<"facebook" | "quiz-page">("quiz-page")

  const autoAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setLeadSource(detectLeadSource())
    return () => {
      if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current)
    }
  }, [])

  const clearAutoAdvance = () => {
    if (autoAdvanceRef.current) {
      clearTimeout(autoAdvanceRef.current)
      autoAdvanceRef.current = null
    }
  }

  const selectedHookOption =
    selectedHookIndex !== null ? content.hookOptions[selectedHookIndex] ?? null : null
  const question = ELIGIBILITY_QUESTIONS[step]

  const selectHookAnswer = (index: number) => {
    clearAutoAdvance()
    setSelectedHookIndex(index)
    setError("")
    // Briefly show the instant reveal, then automatically open the 6-question lead quiz.
    autoAdvanceRef.current = setTimeout(() => {
      setStep(0)
      setPhase("quiz")
    }, 1100)
  }

  const startQuizNow = () => {
    clearAutoAdvance()
    setStep(0)
    setPhase("quiz")
    setError("")
  }

  const restart = () => {
    clearAutoAdvance()
    setPhase(hasHook ? "hook" : "quiz")
    setSelectedHookIndex(null)
    setStep(0)
    setAnswers({})
    setFullName("")
    setPhone("")
    setIntake(ELIGIBILITY_INTAKES[0])
    setCompany("")
    setResult(null)
    setError("")
    setFieldErrors({})
  }

  const selectAnswer = (key: keyof EligibilityAnswers, value: string) => {
    setAnswers((current) => ({ ...current, [key]: value }))
    setError("")
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setFieldErrors({})

    startTransition(async () => {
      try {
        const response = await fetch("/api/leads/eligibility", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName,
            phone,
            intake,
            answers,
            company,
            source: leadSource,
            ...(selectedHookOption
              ? {
                  hookQuestion: content.hookQuestion,
                  hookAnswer: selectedHookOption.label,
                }
              : {}),
          }),
        })
        const payload = (await response.json()) as ApiResponse<EligibilityMatch>

        if (!response.ok || !payload.success) {
          if (!payload.success) {
            setError(payload.error.message)
            setFieldErrors(payload.error.fieldErrors ?? {})
          } else {
            setError("We couldn’t save your report. Please try again.")
          }
          return
        }
        setResult(payload.data)
        trackLead("eligibility-quiz-page")
        setPhase("result")
      } catch {
        setError("We couldn’t connect to save your report. Please try again.")
      }
    })
  }

  const answerLabel = (key: keyof EligibilityAnswers) => {
    const selected = answers[key]
    return (
      ELIGIBILITY_QUESTIONS.find((item) => item.id === key)?.options.find(
        (option) => option.value === selected
      )?.label ?? "Not provided"
    )
  }

  const whatsAppMessage = result
    ? "Hi, I just took the eligibility quiz! I have " +
      answerLabel("academics") +
      ", I’m applying for " +
      answerLabel("studyLevel") +
      ", and my top match is " +
      result.topCountry +
      ". My preferred intake is " +
      intake +
      ". Could you help me with my university options?"
    : ""
  const whatsAppLink =
    withWhatsAppText(whatsappUrl, whatsAppMessage)

  const progressPercent =
    phase === "hook"
      ? selectedHookOption
        ? 18
        : 8
      : phase === "quiz"
        ? Math.round(((step + 1) / ELIGIBILITY_QUESTIONS.length) * 100)
        : 100

  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center bg-brand-forest px-4 py-6 text-brand-charcoal selection:bg-brand-gold/30 selection:text-brand-forest [color-scheme:light] sm:px-6 sm:py-10">
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-brand-cream shadow-[0_24px_80px_-24px_rgba(0,0,0,0.55)]">
        {/* Card Header */}
        <div className="relative overflow-hidden bg-brand-forest-dark px-6 py-6 text-white sm:px-8 sm:py-7">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-12 -bottom-24 size-64 rounded-full border border-white/10"
          />

          <div className="relative flex items-start justify-between gap-4">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                <Sparkles aria-hidden className="size-3.5" />
                {phase === "hook"
                  ? content.hookBadge || "Quick question"
                  : phase === "result"
                    ? "Your personalized report"
                    : content.quizEyebrow}
              </p>
              <h1 className="mt-2 font-serif text-3xl leading-tight font-medium sm:text-[34px]">
                {phase === "hook"
                  ? content.hookHeadline.replace(/\*/g, "")
                  : phase === "result"
                    ? result?.foundation
                      ? "Your pathway plan is ready."
                      : "Your country match is ready."
                    : content.quizTitle}
              </h1>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-emerald-100/75">
                {phase === "hook"
                  ? content.hookSubheadline
                  : phase === "result"
                    ? "A starting point tailored to your study plans, budget and priorities."
                    : content.quizSubtitle}
              </p>
            </div>

            {phase !== "hook" && (
              <button
                type="button"
                onClick={restart}
                aria-label="Restart eligibility quiz"
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-gold"
              >
                <RotateCcw aria-hidden className="size-3.5" />
                <span className="hidden sm:inline">Restart</span>
              </button>
            )}
          </div>

          {phase !== "result" && (
            <div className="relative mt-5">
              <div className="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wide text-emerald-100/70 uppercase">
                <span>
                  {phase === "hook"
                    ? "Quick warm-up question"
                    : phase === "quiz"
                      ? `Question ${String(step + 1).padStart(2, "0")} of 06`
                      : "Your match is almost ready"}
                </span>
                <span>
                  {phase === "hook"
                    ? selectedHookOption
                      ? "Opening quiz…"
                      : "Tap an answer"
                    : phase === "quiz"
                      ? `${progressPercent}%`
                      : "6 / 6"}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-brand-gold transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="px-6 py-6 sm:px-8 sm:py-7">
          {/* STEP 0: CLICKBAIT HOOK QUESTION (auto-advances into the lead quiz on answer) */}
          {phase === "hook" && (
            <div>
              <h2 className="mb-5 max-w-2xl font-serif text-2xl leading-snug text-brand-forest sm:text-[26px]">
                {content.hookQuestion}
              </h2>

              <div className="grid gap-3 sm:grid-cols-2 sm:gap-2.5">
                {content.hookOptions.map((option, index) => {
                  const selected = selectedHookIndex === index
                  return (
                    <button
                      key={option.label}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => selectHookAnswer(index)}
                      className={
                        "flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.99] sm:min-h-14 sm:gap-2.5 sm:p-3 " +
                        (selected
                          ? "border-brand-forest bg-brand-forest/5 ring-1 ring-brand-forest"
                          : "border-brand-border bg-white hover:border-brand-gold")
                      }
                    >
                      <span
                        className={
                          "flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold sm:size-8 " +
                          (selected
                            ? "bg-brand-forest text-white"
                            : "bg-brand-cream text-brand-forest")
                        }
                      >
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-brand-charcoal sm:text-[13px]">
                          {option.label}
                        </span>
                        {option.hint && (
                          <span className="mt-1 block text-xs leading-relaxed text-brand-muted sm:text-[11px]">
                            {option.hint}
                          </span>
                        )}
                      </span>
                      {selected && (
                        <Check
                          aria-hidden
                          className="size-4 shrink-0 text-brand-forest"
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {selectedHookOption && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-5 flex flex-col gap-3 rounded-2xl bg-brand-forest p-4 text-white sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="min-w-0">
                    <p className="font-serif text-xl leading-snug text-brand-gold">
                      {selectedHookOption.revealTitle}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-100/85">
                      {selectedHookOption.revealBody}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={startQuizNow}
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand-gold px-4 text-xs font-semibold text-brand-forest transition hover:bg-brand-gold-hover"
                  >
                    {content.hookCtaLabel}
                    <ArrowRight aria-hidden className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEPS 1–6: THE LEAD ELIGIBILITY QUIZ */}
          {phase === "quiz" && question && (
            <div>
              {selectedHookOption && step === 0 && (
                <div className="mb-5 rounded-2xl border border-brand-gold/40 bg-white px-4 py-3 text-xs leading-relaxed text-brand-muted">
                  <span className="font-semibold text-brand-forest">
                    {selectedHookOption.revealTitle}
                  </span>{" "}
                  {selectedHookOption.revealBody}
                </div>
              )}

              <h2 className="mb-5 max-w-xl font-serif text-2xl leading-snug text-brand-forest sm:mb-4 sm:text-[26px]">
                {question.prompt}
              </h2>

              <div className="grid gap-3 sm:grid-cols-2 sm:gap-2.5">
                {question.options.map((option, index) => {
                  const selected = answers[question.id] === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => selectAnswer(question.id, option.value)}
                      className={
                        "flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.99] sm:min-h-14 sm:gap-2.5 sm:p-3 " +
                        (selected
                          ? "border-brand-forest bg-brand-forest/5 ring-1 ring-brand-forest"
                          : "border-brand-border bg-white hover:border-brand-gold")
                      }
                    >
                      <span
                        className={
                          "flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold sm:size-8 " +
                          (selected
                            ? "bg-brand-forest text-white"
                            : "bg-brand-cream text-brand-forest")
                        }
                      >
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-brand-charcoal sm:text-[13px]">
                          {option.label}
                        </span>
                        {option.description && (
                          <span className="mt-1 block text-xs leading-relaxed text-brand-muted sm:text-[11px]">
                            {option.description}
                          </span>
                        )}
                      </span>
                      {selected && (
                        <Check
                          aria-hidden
                          className="size-4 shrink-0 text-brand-forest"
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-brand-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    if (step === 0 && hasHook) {
                      clearAutoAdvance()
                      setPhase("hook")
                    } else {
                      setStep((current) => Math.max(0, current - 1))
                    }
                  }}
                  disabled={step === 0 && !hasHook}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold text-brand-forest transition hover:bg-white disabled:pointer-events-none disabled:opacity-0"
                >
                  <ArrowLeft aria-hidden className="size-4" />
                  Back
                </button>

                <button
                  type="button"
                  disabled={!answers[question.id]}
                  onClick={() => {
                    if (step + 1 < ELIGIBILITY_QUESTIONS.length) {
                      setStep((current) => current + 1)
                    } else {
                      setPhase("capture")
                    }
                  }}
                  className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-brand-forest px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-forest-dark active:scale-[0.99] disabled:pointer-events-none disabled:opacity-40"
                >
                  {step === ELIGIBILITY_QUESTIONS.length - 1
                    ? "Continue to my results"
                    : "Continue"}
                  <ArrowRight aria-hidden className="size-4" />
                </button>
              </div>
            </div>
          )}

          {/* LEAD CAPTURE FORM */}
          {phase === "capture" && (
            <div>
              <p className="mb-2 text-[10px] font-semibold tracking-[0.16em] text-amber-700 uppercase">
                One last step
              </p>
              <h2 className="font-serif text-2xl leading-snug text-brand-forest sm:text-3xl">
                {content.captureTitle}
              </h2>
              <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-brand-muted">
                {content.captureSubtitle}
              </p>

              <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
                <div className="sr-only" aria-hidden>
                  <label htmlFor="page-quiz-company">Company</label>
                  <input
                    id="page-quiz-company"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                    value={company}
                    onChange={(event) => setCompany(event.currentTarget.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="page-quiz-full-name"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Full name
                  </label>
                  <input
                    id="page-quiz-full-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(event) => setFullName(event.currentTarget.value)}
                    required
                    aria-invalid={!!fieldErrors.fullName || undefined}
                    className="h-12 w-full rounded-xl border border-brand-border bg-white px-4 text-sm text-brand-charcoal transition outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                    placeholder="Your full name"
                  />
                  {fieldErrors.fullName?.[0] && (
                    <p className="mt-1 text-xs text-red-700">
                      {fieldErrors.fullName[0]}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="page-quiz-phone"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    WhatsApp number
                  </label>
                  <div className="flex h-12 overflow-hidden rounded-xl border border-brand-border bg-white focus-within:ring-2 focus-within:ring-brand-gold">
                    <span className="inline-flex items-center border-r border-brand-border bg-brand-cream px-4 text-sm font-medium text-brand-muted">
                      +977
                    </span>
                    <input
                      id="page-quiz-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={phone}
                      onChange={(event) =>
                        setPhone(event.currentTarget.value.replace(/[^\d\s-]/g, ""))
                      }
                      required
                      aria-invalid={!!fieldErrors.phone || undefined}
                      className="min-w-0 flex-1 bg-transparent px-4 text-sm text-brand-charcoal outline-none"
                      placeholder="Mobile number"
                    />
                  </div>
                  {fieldErrors.phone?.[0] && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.phone[0]}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="page-quiz-intake"
                    className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                  >
                    Preferred intake
                  </label>
                  <select
                    id="page-quiz-intake"
                    value={intake}
                    onChange={(event) =>
                      setIntake(
                        event.currentTarget.value as (typeof ELIGIBILITY_INTAKES)[number]
                      )
                    }
                    className="h-12 w-full rounded-xl border border-brand-border bg-white px-4 text-sm text-brand-charcoal outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                  >
                    {ELIGIBILITY_INTAKES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={pending || !fullName.trim() || !phone.trim()}
                  className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-forest px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-forest-dark active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
                >
                  {pending ? (
                    <>
                      <LoaderCircle aria-hidden className="size-4 animate-spin" />
                      Preparing your report…
                    </>
                  ) : (
                    <>
                      Unlock my eligibility report
                      <ArrowRight aria-hidden className="size-4" />
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] leading-relaxed text-brand-muted">
                  Your details stay private. A counsellor will use them to prepare
                  relevant options.
                </p>
              </form>

              <button
                type="button"
                onClick={() => {
                  setStep(ELIGIBILITY_QUESTIONS.length - 1)
                  setPhase("quiz")
                }}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-brand-forest underline underline-offset-4"
              >
                <ArrowLeft aria-hidden className="size-3.5" />
                Review my answers
              </button>
            </div>
          )}

          {/* PERSONALIZED REPORT */}
          {phase === "result" && result && (
            <div>
              {result.foundation && (
                <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4">
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-amber-800 uppercase">
                    Recommended next step
                  </p>
                  <p className="mt-1 font-serif text-xl text-brand-forest">
                    Foundation / Pathway Counseling
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                    Your results are still being finalized. A counsellor can review
                    pathway options with you.
                  </p>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-brand-forest p-5 text-white">
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-brand-gold uppercase">
                    Top country match
                  </p>
                  <h2 className="mt-2 font-serif text-3xl">{result.topCountry}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-emerald-100/75">
                    Based on your study level, grades, English status, budget and
                    priorities.
                  </p>
                </div>
                {result.backupCountry && (
                  <div className="rounded-2xl border border-brand-border bg-white p-5">
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-brand-muted uppercase">
                      Backup option
                    </p>
                    <h2 className="mt-2 font-serif text-2xl text-brand-forest">
                      {result.backupCountry}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-brand-muted">
                      A counsellor can compare entry requirements and fees for both options.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 rounded-2xl border border-brand-border bg-white p-5">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-brand-muted uppercase">
                  Estimated scholarship outlook
                </p>
                <p className="mt-2 font-semibold text-brand-forest">
                  {result.scholarshipEstimate}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-brand-muted">
                  Awards and eligibility vary by university and programme; this is an
                  estimate, not an offer.
                </p>
              </div>

              <div className="mt-5">
                <p className="mb-3 text-[10px] font-semibold tracking-[0.16em] text-brand-muted uppercase">
                  Why this may fit
                </p>
                <ul className="space-y-2.5">
                  {result.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex gap-2.5 text-sm leading-relaxed text-brand-charcoal"
                    >
                      <Check
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-brand-forest"
                      />
                      {highlight}
                    </li>
                  ))}
                </ul>

                {result.dependentNotice && (
                  <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4">
                    <p className="text-xs leading-relaxed text-brand-charcoal">
                      {result.dependentNotice}
                    </p>
                    <a
                      href="https://www.gov.uk/student-visa/family-members"
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-xs font-semibold text-brand-forest underline underline-offset-4"
                    >
                      Check current UK dependant rules
                    </a>
                  </div>
                )}

                <p className="mt-4 text-[11px] leading-relaxed text-brand-muted">
                  Admissions, scholarships and visa rules depend on the university, course
                  and current requirements. Your counsellor will confirm the details for
                  your profile.
                </p>
              </div>

              <a
                href={whatsAppLink}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-[#14845b] px-5 text-sm font-semibold text-white transition hover:bg-[#0f704c]"
              >
                Chat with a counsellor on WhatsApp
                <ArrowRight aria-hidden className="size-4" />
              </a>

              <button
                type="button"
                onClick={restart}
                className="mt-4 w-full cursor-pointer text-center text-xs font-semibold text-brand-forest underline underline-offset-4"
              >
                Take the quiz again
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
