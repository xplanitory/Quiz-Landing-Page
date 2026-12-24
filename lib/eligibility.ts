import type { QuizAnswers } from "@/lib/quiz-options"

export type RateTierId = "prime" | "near-prime" | "specialist"

export interface RateTier {
  id: RateTierId
  position: 0 | 1 | 2
  label: string
  headline: string
  summary: string
}

export const rateTiers: Record<RateTierId, RateTier> = {
  prime: {
    id: "prime",
    position: 0,
    label: "Prime",
    headline: "You look likely to qualify for our lowest rate tier",
    summary: "Your profile matches what lenders look for when offering their sharpest rates.",
  },
  "near-prime": {
    id: "near-prime",
    position: 1,
    label: "Competitive",
    headline: "You look likely to qualify for competitive rates",
    summary: "Several lenders on our panel suit your profile. A broker can confirm the best fit.",
  },
  specialist: {
    id: "specialist",
    position: 2,
    label: "Specialist",
    headline: "You may still qualify with a specialist lender",
    summary: "Past credit issues don't rule you out. We work with lenders who look beyond your score.",
  },
}

export const rateTierOrder: RateTier[] = [rateTiers.prime, rateTiers["near-prime"], rateTiers.specialist]

export function estimateRateTier(answers: Pick<QuizAnswers, "creditHistory" | "applicantType" | "deposit">): RateTier {
  if (answers.creditHistory === "challenged") return rateTiers.specialist

  let score = answers.creditHistory === "good" ? 2 : 1
  if (answers.applicantType === "other") score -= 1
  if (answers.deposit === "yes") score += 1

  return score >= 2 ? rateTiers.prime : rateTiers["near-prime"]
}

export function getEligibilityFactors(answers: QuizAnswers) {
  const factors: string[] = []
  if (answers.creditHistory === "good") factors.push("Clean credit history")
  if (answers.applicantType === "payg") factors.push("Regular PAYG income")
  if (answers.applicantType === "self-employed" || answers.applicantType === "business") {
    factors.push("Lenders on our panel accept ABN and business income")
  }
  if (answers.deposit === "yes") factors.push("Deposit or trade-in can lower your rate")
  if (answers.creditHistory === "challenged") factors.push("Specialist lenders consider past defaults")
  if (factors.length < 3) factors.push("Lenders available for your loan amount")
  return factors.slice(0, 3)
}
