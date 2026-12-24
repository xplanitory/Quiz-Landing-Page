import { NextResponse } from "next/server"
import { business } from "@/lib/business"
import { answerLabels, getOptionLabel, quizQuestions, type QuizAnswerKey } from "@/lib/quiz-options"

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

---
Submitted via quiz.spidifinance.com.au
  `.trim()

  try {
    if (process.env.RESEND_API_KEY) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "Finance Quiz <onboarding@resend.dev>",
          to: [business.email],
          subject: `New Finance Enquiry from ${name.replace(/[\r\n]/g, " ")}`,
          text: emailContent,
          reply_to: email,
        }),
      })

      if (!res.ok) {
        console.error("Failed to send email via Resend:", await res.text())
      }
    } else {
      console.log(`NEW QUIZ SUBMISSION (no email service configured) - send to ${business.email}\n${emailContent}`)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error processing quiz submission:", error)
    return NextResponse.json({ error: "Failed to process submission" }, { status: 500 })
  }
}
