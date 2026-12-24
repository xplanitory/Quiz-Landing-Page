"use client"

import { useState } from "react"
import type { LucideIcon } from "lucide-react"
import {
  ArrowLeft,
  ArrowRight,
  Car,
  Caravan,
  Check,
  Clock,
  Loader2,
  Motorbike,
  Phone,
  ShieldCheck,
  Truck,
  Wallet,
  Wrench,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { business } from "@/lib/business"
import { estimateRateTier, getEligibilityFactors, rateTierOrder, type RateTier } from "@/lib/eligibility"
import { answerLabels, getOptionLabel, quizQuestions, type QuizAnswerKey, type QuizAnswers } from "@/lib/quiz-options"

type QuizStep = "intro" | "questions" | "checking" | "result" | "success"

interface ContactInfo {
  name: string
  email: string
  phone: string
  message: string
}

const assetIcons: Record<string, LucideIcon> = {
  car: Car,
  motorcycle: Motorbike,
  commercial: Truck,
  equipment: Wrench,
  recreational: Caravan,
  personal: Wallet,
}

const emptyAnswers: QuizAnswers = {
  assetType: "",
  financeAmount: "",
  applicantType: "",
  creditHistory: "",
  deposit: "",
}

const CHECKING_DURATION_MS = 1400

export function AssetFinanceQuiz() {
  const [step, setStep] = useState<QuizStep>("intro")
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>(emptyAnswers)
  const [contactInfo, setContactInfo] = useState<ContactInfo>({ name: "", email: "", phone: "", message: "" })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")

  const handleAnswerSelect = (key: QuizAnswerKey, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }))
    setTimeout(() => {
      if (currentQuestion < quizQuestions.length - 1) {
        setCurrentQuestion((prev) => prev + 1)
      } else {
        setStep("checking")
        setTimeout(() => setStep("result"), CHECKING_DURATION_MS)
      }
    }, 250)
  }

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1)
    } else {
      setStep("intro")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError("")
    try {
      const response = await fetch("/api/submit-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, contactInfo }),
      })
      if (!response.ok) throw new Error("Failed to submit")
      setStep("success")
    } catch {
      setSubmitError(`Something went wrong. Please try again or call us on ${business.phoneDisplay}.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (step === "intro") {
    return (
      <div className="flex flex-col items-center gap-8 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-2 text-sm font-medium text-accent">
          <Clock className="h-4 w-4" aria-hidden="true" />5 questions &middot; about 2 minutes
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-foreground text-balance md:text-5xl lg:text-6xl">
          See What <span className="text-accent">Rate</span> You Could Get
        </h1>

        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty md:text-xl">
          Answer five quick questions to check your eligibility and see your estimated rate tier for a car,
          motorcycle, ute, truck, equipment, caravan, boat or personal loan.
        </p>

        <Button
          size="lg"
          onClick={() => setStep("questions")}
          className="rounded-full bg-primary px-8 py-6 text-lg text-primary-foreground hover:bg-primary/90"
        >
          Check My Eligibility
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>

        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
          {["No credit check", "Won't affect your credit score", "Instant result"].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-accent" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  if (step === "questions") {
    const question = quizQuestions[currentQuestion]
    const progress = ((currentQuestion + 1) / quizQuestions.length) * 100
    const hasIcons = question.key === "assetType"
    const remaining = quizQuestions.length - currentQuestion - 1

    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>
              Question {currentQuestion + 1} of {quizQuestions.length}
            </span>
            <span>{remaining === 0 ? "Last one!" : `${remaining} to go`}</span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Quiz progress"
          >
            <div
              className="h-full rounded-full bg-accent transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <fieldset className="flex flex-col gap-6">
          <legend className="flex flex-col gap-2">
            <span className="text-2xl font-semibold text-foreground text-balance md:text-3xl">{question.title}</span>
            {"description" in question && (
              <span className="text-sm leading-relaxed text-muted-foreground">{question.description}</span>
            )}
          </legend>

          <div className={`mt-6 grid gap-3 ${hasIcons ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
            {question.options.map((option) => {
              const Icon = hasIcons ? assetIcons[option.id] : undefined
              const selected = answers[question.key] === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleAnswerSelect(question.key, option.id)}
                  className={`rounded-xl border-2 p-4 text-left transition-all duration-200 hover:border-accent hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    selected ? "border-accent bg-accent/10" : "border-border bg-card"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {Icon && (
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    )}
                    <span className="font-medium text-foreground">{option.label}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="flex justify-between">
          <Button variant="ghost" onClick={handleBack} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>
      </div>
    )
  }

  if (step === "checking") {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center" role="status" aria-live="polite">
        <Loader2 className="h-12 w-12 animate-spin text-accent" aria-hidden="true" />
        <h2 className="text-2xl font-semibold text-foreground md:text-3xl">Checking your eligibility...</h2>
        <p className="leading-relaxed text-muted-foreground">Matching your answers against our lender panel.</p>
      </div>
    )
  }

  if (step === "result") {
    const tier = estimateRateTier(answers)
    const factors = getEligibilityFactors(answers)

    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-2 text-sm font-medium text-accent">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Your eligibility result
          </p>
          <h2 className="text-4xl font-extrabold uppercase leading-tight tracking-tight text-success text-balance md:text-6xl">
  {tier.headline}
  </h2>
          <p className="max-w-xl leading-relaxed text-muted-foreground text-pretty">{tier.summary}</p>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
            <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
            A broker will respond within 60 minutes during business hours
          </p>
        </div>

        <Card className="flex flex-col gap-6 border-border bg-card p-6 md:p-8">
          <RateTierMeter tier={tier} />

          <ul className="flex flex-col gap-3">
            {factors.map((factor) => (
              <li key={factor} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {factor}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="border-border bg-card p-6 md:p-8">
          <div className="mb-6 flex flex-col gap-2">
            <h3 className="text-xl font-semibold text-foreground">Get your personalised rate</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              A broker will confirm your exact rate and repayments from our lender panel within 60 minutes during business hours.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="name" className="text-sm font-medium text-foreground">
                Full Name *
              </label>
              <Input
                id="name"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={contactInfo.name}
                onChange={(e) => setContactInfo((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="John Smith"
                className="border-border bg-background"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-medium text-foreground">
                  Email Address *
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  maxLength={200}
                  autoComplete="email"
                  value={contactInfo.email}
                  onChange={(e) => setContactInfo((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="john@example.com.au"
                  className="border-border bg-background"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="phone" className="text-sm font-medium text-foreground">
                  Phone Number *
                </label>
                <Input
                  id="phone"
                  type="tel"
                  required
                  maxLength={30}
                  autoComplete="tel"
                  value={contactInfo.phone}
                  onChange={(e) => setContactInfo((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="0400 000 000"
                  className="border-border bg-background"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="message" className="text-sm font-medium text-foreground">
                Anything else? (Optional)
              </label>
              <textarea
                id="message"
                maxLength={2000}
                value={contactInfo.message}
                onChange={(e) => setContactInfo((prev) => ({ ...prev, message: e.target.value }))}
                placeholder="e.g. the vehicle you have in mind or when you're looking to buy"
                rows={2}
                className="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {submitError && (
              <p className="text-sm text-destructive" role="alert">
                {submitError}
              </p>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary py-6 text-lg text-primary-foreground hover:bg-primary/90"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  Get My Personalised Rate
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              {`Your result is an estimate based on your answers, not a credit offer or approval. Your actual rate depends on a full assessment by the lender. By submitting, you agree to be contacted by ${business.legalName} (Credit Representative ${business.creditRepNumber}) about your enquiry. This quiz does not perform a credit check.`}
            </p>
          </form>
        </Card>

        <Button
          variant="ghost"
          onClick={() => {
            setCurrentQuestion(quizQuestions.length - 1)
            setStep("questions")
          }}
          className="mx-auto flex text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Change my answers
        </Button>
      </div>
    )
  }

  if (step === "success") {
    const tier = estimateRateTier(answers)

    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-8 text-center">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-accent/10">
          <Check className="h-10 w-10 text-accent" aria-hidden="true" />
        </div>

        <h2 className="text-3xl font-semibold text-foreground md:text-4xl">
          Thanks, {contactInfo.name.trim().split(" ")[0]}!
        </h2>

        <p className="text-lg leading-relaxed text-muted-foreground text-pretty">
          A broker is reviewing your answers and will be in touch shortly with your personalised rate and repayments.
        </p>

        <Card className="w-full border-border bg-card p-6 text-left">
          <h3 className="mb-4 font-semibold text-foreground">Your Summary</h3>
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Estimated Rate Tier</dt>
              <dd className="text-right font-semibold text-accent">{tier.label}</dd>
            </div>
            {quizQuestions.map(({ key }) => (
              <div key={key} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{answerLabels[key]}</dt>
                <dd className="text-right font-medium text-foreground">{getOptionLabel(key, answers[key])}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <p className="flex items-center gap-2 text-muted-foreground">
          <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
          {"Prefer to talk now? Call "}
          <a href={business.phoneHref} className="font-medium text-foreground underline-offset-4 hover:underline">
            {business.phoneDisplay}
          </a>
        </p>
      </div>
    )
  }

  return null
}

function RateTierMeter({ tier }: { tier: RateTier }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-medium text-muted-foreground">Estimated rate tier</span>
        <span className="text-2xl font-bold text-accent">{tier.label}</span>
      </div>
      <ol className="grid grid-cols-3 gap-2" aria-label={`Estimated rate tier: ${tier.label}`}>
        {rateTierOrder.map((t) => {
          const active = t.id === tier.id
          return (
            <li key={t.id} className="flex flex-col gap-2" aria-current={active ? "true" : undefined}>
              <span className={`h-3 rounded-full ${active ? "bg-accent" : "bg-muted"}`} aria-hidden="true" />
              <span className={`text-xs ${active ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                {t.label}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="text-xs leading-relaxed text-muted-foreground">Lowest rates on the left.</p>
    </div>
  )
}
