import { NextResponse } from "next/server"
import { business } from "@/lib/business"
import { estimateRateTier } from "@/lib/eligibility"
import { answerLabels, getOptionLabel, quizQuestions, type QuizAnswerKey, type QuizAnswers } from "@/lib/quiz-options"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function readString(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length <= maxLength ? trimmed : null
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  const { answers, contactInfo } = (body ?? {}) as { answers?: Record<string, unknown>; contactInfo?: Record<string, unknown> }
  if (!answers || !contactInfo) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  const answerLines: string[] = []
  for (const { key } of quizQuestions) {
    const id = answers[key]
    const label = typeof id === "string" ? getOptionLabel(key as QuizAnswerKey, id) : undefined
    if (!label) {
      return NextResponse.json({ error: `Invalid answer for ${answerLabels[key]}` }, { status: 400 })
    }
    answerLines.push(`${answerLabels[key]}: ${label}`)
  }

  const tier = estimateRateTier(answers as QuizAnswers)

  const name = readString(contactInfo.name, 100)
  const email = readString(contactInfo.email, 200)
  const phone = readString(contactInfo.phone, 30)
  const message = readString(contactInfo.message ?? "", 2000)

  if (!name || !email || !EMAIL_PATTERN.test(email) || !phone || !/^[\d\s()+-]{6,30}$/.test(phone) || message === null) {
    return NextResponse.json({ error: "Please check your contact details" }, { status: 400 })
  }

  const emailContent = `
New Finance Quiz Submission
===========================

CONTACT DETAILS
---------------
Name: ${name}
Email: ${email}
Phone: ${phone}
Additional Message: ${message || "None provided"}

QUIZ RESPONSES
--------------
${answerLines.join("\n")}
Estimated Rate Tier (shown to customer): ${tier.label}

---
Submitted via quiz.spidifinance.com.au
  `.trim()

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error("Quiz submission rejected: RESEND_API_KEY is not configured")
    return NextResponse.json({ error: "Email service is not configured" }, { status: 503 })
  }

  // The sender must be on a domain verified in Resend (spidifinance.com.au).
  const from = process.env.RESEND_FROM_EMAIL || "Finance Quiz <enquiries@spidifinance.com.au>"
  const to = process.env.ENQUIRY_TO_EMAIL || business.email

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `New Finance Enquiry from ${name.replace(/[\r\n]/g, " ")}`,
        text: emailContent,
        reply_to: email,
      }),
    })

    if (!res.ok) {
      console.error("Failed to send email via Resend:", res.status, await res.text())
      return NextResponse.json({ error: "Failed to send enquiry" }, { status: 502 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error processing quiz submission:", error)
    return NextResponse.json({ error: "Failed to process submission" }, { status: 500 })
  }
}
