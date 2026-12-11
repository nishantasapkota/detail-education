"use client"

import { useState, useTransition } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  LoaderCircle,
  Sparkles,
  X,
} from "lucide-react"

import { withWhatsAppText } from "@/lib/whatsapp"
import { trackLead } from "@/lib/track"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ELIGIBILITY_QUESTIONS } from "@/lib/eligibility-quiz"
import { ELIGIBILITY_INTAKES, type EligibilityAnswers } from "@/lib/validations/lead"
import type { EligibilityMatch } from "@/lib/eligibility-quiz"
import type { ApiResponse } from "@/types/api"

type Props = { whatsappUrl: string }

export function EligibilityQuiz({ whatsappUrl }: Props) {
  const [open, setOpen] = useState(false)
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

  const question = ELIGIBILITY_QUESTIONS[step]
  const isQuestion = step < ELIGIBILITY_QUESTIONS.length
  const isCapture = step === ELIGIBILITY_QUESTIONS.length

  const restart = () => {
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
          body: JSON.stringify({ fullName, phone, intake, answers, company }),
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
        trackLead("eligibility-quiz")
        setStep(ELIGIBILITY_QUESTIONS.length + 1)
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        type="button"
        data-lenis-prevent
        aria-label="Open the 60-second study eligibility quiz"
        className="fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-[45] flex cursor-pointer touch-manipulation items-center gap-3 rounded-full border border-white/15 bg-brand-forest p-2 text-left text-white shadow-[0_16px_50px_-16px_rgb(20_39_32/0.7)] transition select-none active:scale-95 focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 sm:right-7 sm:bottom-7 sm:py-2.5 sm:pr-5 sm:pl-2.5 sm:hover:-translate-y-1 sm:hover:bg-brand-forest-dark"
      >
        <span className="pointer-events-none flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-gold text-brand-forest">
          <GraduationCap aria-hidden className="size-5" />
        </span>
        <span className="pointer-events-none hidden sm:block">
          <span className="block text-[10px] font-semibold tracking-[0.14em] text-brand-gold uppercase">
            Free 60-second quiz
          </span>
          <span className="mt-0.5 block text-sm font-semibold">Find my study match</span>
        </span>
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        data-lenis-prevent
        className="flex h-[90dvh] max-h-[860px] min-h-0 flex-col gap-0 overflow-hidden rounded-3xl border-0 bg-brand-cream p-0 shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-4rem)] sm:max-w-3xl"
      >
          <div className="relative shrink-0 overflow-hidden rounded-t-3xl bg-brand-forest px-6 py-7 text-white sm:px-8 sm:py-6">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-12 -bottom-24 size-64 rounded-full border border-white/10"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close eligibility quiz"
              className="absolute top-4 right-4 z-10 flex size-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-gold"
            >
              <X aria-hidden className="size-4" />
            </button>
            <DialogHeader className="relative z-0 max-w-xl gap-2">
              <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                <Sparkles aria-hidden className="size-3.5" />
                {result ? "Your personalized report" : "Study abroad, made clearer"}
              </p>
              <DialogTitle className="font-serif text-3xl leading-tight font-medium sm:text-[34px]">
                {result
                  ? result.foundation
                    ? "Your pathway plan is ready."
                    : "Your country match is ready."
                  : "Find your study match."}
              </DialogTitle>
              <DialogDescription className="max-w-lg text-sm leading-relaxed text-emerald-100/75">
                {result
                  ? "A starting point tailored to your study plans, budget and priorities."
                  : "Six quick questions. No pressure, and it takes about a minute."}
              </DialogDescription>
            </DialogHeader>
            {!result && (
              <div className="relative z-0 mt-6 sm:mt-4">
                <div className="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wide text-emerald-100/70">
                  <span>
                    {isQuestion
                      ? "QUESTION " + String(step + 1).padStart(2, "0") + " OF 06"
                      : "YOUR MATCH IS ALMOST READY"}
                  </span>
                  <span>{isQuestion ? Math.round(((step + 1) / 6) * 100) : "6 / 6"}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-brand-gold transition-all duration-300"
                    style={{ width: (isQuestion ? ((step + 1) / 6) * 100 : 100) + "%" }}
                  />
                </div>
              </div>
            )}
          </div>

          <div
            data-lenis-prevent
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6 [-webkit-overflow-scrolling:touch] sm:px-8 sm:py-6"
          >
            {isQuestion && question && (
              <div>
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
                          "flex min-h-16 w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition sm:min-h-14 sm:gap-2.5 sm:p-3 " +
                          (selected
                            ? "border-brand-forest bg-brand-forest/5 ring-1 ring-brand-forest"
                            : "border-brand-border bg-white hover:border-brand-gold hover:bg-white")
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
                <div className="sticky bottom-0 z-10 -mx-6 mt-5 flex items-center justify-between gap-3 border-t border-brand-border bg-brand-cream/95 px-6 py-3 backdrop-blur-sm sm:-mx-8 sm:mt-4 sm:px-8">
                  <button
                    type="button"
                    onClick={() => setStep((current) => Math.max(0, current - 1))}
                    disabled={step === 0}
                    className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-brand-forest transition hover:bg-white disabled:pointer-events-none disabled:opacity-0"
                  >
                    <ArrowLeft aria-hidden className="size-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={!answers[question.id]}
                    onClick={() =>
                      setStep((current) =>
                        current + 1 < ELIGIBILITY_QUESTIONS.length
                          ? current + 1
                          : ELIGIBILITY_QUESTIONS.length
                      )
                    }
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-forest px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-forest-dark disabled:pointer-events-none disabled:opacity-40"
                  >
                    {step === ELIGIBILITY_QUESTIONS.length - 1
                      ? "Continue to my results"
                      : "Continue"}
                    <ArrowRight aria-hidden className="size-4" />
                  </button>
                </div>
              </div>
            )}

            {isCapture && (
              <div>
                <p className="mb-2 text-[10px] font-semibold tracking-[0.16em] text-amber-700 uppercase">
                  One last step
                </p>
                <h2 className="font-serif text-2xl leading-snug text-brand-forest sm:text-3xl">
                  🎉 Your Country &amp; Scholarship Match is Ready!
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-brand-muted">
                  Where should we send your personalized university list and fee
                  breakdown?
                </p>

                <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
                  <div className="sr-only" aria-hidden>
                    <label htmlFor="quiz-company">Company</label>
                    <input
                      id="quiz-company"
                      name="company"
                      tabIndex={-1}
                      autoComplete="off"
                      value={company}
                      onChange={(event) => setCompany(event.currentTarget.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quiz-full-name"
                      className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                    >
                      Full name
                    </label>
                    <input
                      id="quiz-full-name"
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
                      htmlFor="quiz-phone"
                      className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                    >
                      WhatsApp number
                    </label>
                    <div className="flex h-12 overflow-hidden rounded-xl border border-brand-border bg-white focus-within:ring-2 focus-within:ring-brand-gold">
                      <span className="inline-flex items-center border-r border-brand-border bg-brand-cream px-4 text-sm font-medium text-brand-muted">
                        +977
                      </span>
                      <input
                        id="quiz-phone"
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
                      htmlFor="quiz-intake"
                      className="mb-1.5 block text-xs font-semibold text-brand-charcoal"
                    >
                      Preferred intake
                    </label>
                    <select
                      id="quiz-intake"
                      value={intake}
                      onChange={(event) =>
                        setIntake(
                          event.currentTarget
                            .value as (typeof ELIGIBILITY_INTAKES)[number]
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
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-forest px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-forest-dark disabled:pointer-events-none disabled:opacity-50"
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
                    Your details stay private. A counselor will use them to prepare
                    relevant options.
                  </p>
                </form>
                <button
                  type="button"
                  onClick={() => setStep(ELIGIBILITY_QUESTIONS.length - 1)}
                  className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-brand-forest underline underline-offset-4"
                >
                  <ArrowLeft aria-hidden className="size-3.5" />
                  Review my answers
                </button>
              </div>
            )}

            {result && (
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
                      Your results are still being finalized. A counselor can review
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
                        A counselor can compare entry requirements and fees for both
                        options.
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
                    Admissions, scholarships and visa rules depend on the university,
                    course and current requirements. Your counselor will confirm the
                    details for your profile.
                  </p>
                </div>

                <a
                  href={whatsAppLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-[#14845b] px-5 text-sm font-semibold text-white transition hover:bg-[#0f704c]"
                >
                  Chat with a counselor on WhatsApp
                  <ArrowRight aria-hidden className="size-4" />
                </a>
                <button
                  type="button"
                  onClick={restart}
                  className="mt-4 w-full text-center text-xs font-semibold text-brand-forest underline underline-offset-4"
                >
                  Take the quiz again
                </button>
              </div>
            )}
          </div>
        </DialogContent>
    </Dialog>
  )
}
