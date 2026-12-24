"use client"

import { useState } from "react"
import type { LucideIcon } from "lucide-react"
import { ArrowLeft, ArrowRight, Car, Caravan, Check, Loader2, Motorbike, Phone, Truck, Wallet, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { business } from "@/lib/business"
import { answerLabels, getOptionLabel, quizQuestions, type QuizAnswerKey, type QuizAnswers } from "@/lib/quiz-options"

type QuizStep = "intro" | "questions" | "contact" | "success"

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
  purchaseTimeline: "",
  applicantType: "",
  creditHistory: "",
  financeAmount: "",
}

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
        setStep("contact")
      }
    }, 300)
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
          <span className="h-2 w-2 animate-pulse rounded-full bg-accent" aria-hidden="true" />
          2-Minute Quiz
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-foreground text-balance md:text-5xl lg:text-6xl">
          Find the Right <span className="text-accent">Finance</span> for Your Next Ride
        </h1>

        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty md:text-xl">
          Cars, motorcycles, utes, trucks, equipment, caravans, boats and personal loans. Answer five quick questions
          and we&apos;ll compare options from our lender panel for you.
        </p>

        <Button
          size="lg"
          onClick={() => setStep("questions")}
          className="rounded-full bg-primary px-8 py-6 text-lg text-primary-foreground hover:bg-primary/90"
        >
          Start Quiz
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>

        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
          {["No obligation", "All credit histories welcome", "Takes 2 minutes"].map((item) => (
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

    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>
              Question {currentQuestion + 1} of {quizQuestions.length}
            </span>
            <span>{Math.round(progress)}% complete</span>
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

  if (step === "contact") {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">
            <Check className="h-8 w-8 text-accent" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-semibold text-foreground md:text-3xl">Great! Almost there...</h2>
          <p className="leading-relaxed text-muted-foreground">
            Enter your details and a broker will get back to you with options that suit your situation.
          </p>
        </div>

        <Card className="border-border bg-card p-6 md:p-8">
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

            <div className="flex flex-col gap-2">
              <label htmlFor="message" className="text-sm font-medium text-foreground">
                Additional Details (Optional)
              </label>
              <textarea
                id="message"
                maxLength={2000}
                value={contactInfo.message}
                onChange={(e) => setContactInfo((prev) => ({ ...prev, message: e.target.value }))}
                placeholder="e.g. the vehicle you have in mind, deposit or trade-in"
                rows={3}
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
                  Submitting...
                </>
              ) : (
                <>
                  Get My Options
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              {`By submitting, you agree to be contacted by phone or email by ${business.legalName} (Credit Representative ${business.creditRepNumber}) about your enquiry. Submitting this quiz does not affect your credit score.`}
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
          Back to quiz
        </Button>
      </div>
    )
  }

  if (step === "success") {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-8 text-center">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-accent/10">
          <Check className="h-10 w-10 text-accent" aria-hidden="true" />
        </div>

        <h2 className="text-3xl font-semibold text-foreground md:text-4xl">
          Thank You, {contactInfo.name.trim().split(" ")[0]}!
        </h2>

        <p className="text-lg leading-relaxed text-muted-foreground">
          We&apos;ve received your enquiry and a broker will be in touch shortly to talk through your options.
        </p>

        <Card className="w-full border-border bg-card p-6 text-left">
          <h3 className="mb-4 font-semibold text-foreground">Your Quiz Summary</h3>
          <dl className="flex flex-col gap-3 text-sm">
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
