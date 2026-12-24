export interface QuizOption {
  id: string
  label: string
}

export const assetTypes = [
  { id: "car", label: "Car (new or used)" },
  { id: "motorcycle", label: "Motorcycle" },
  { id: "commercial", label: "Truck, Van or Ute" },
  { id: "equipment", label: "Business Equipment" },
  { id: "recreational", label: "Caravan, Boat or Jet Ski" },
  { id: "personal", label: "Personal Loan" },
] as const satisfies readonly QuizOption[]

export const purchaseTimelines = [
  { id: "asap", label: "As soon as possible" },
  { id: "1month", label: "Within 1 month" },
  { id: "3months", label: "1-3 months" },
  { id: "exploring", label: "Just exploring options" },
] as const satisfies readonly QuizOption[]

export const applicantTypes = [
  { id: "payg", label: "Employed (PAYG)" },
  { id: "self-employed", label: "Self-employed / ABN holder" },
  { id: "business", label: "Buying through a business (company or trust)" },
  { id: "other", label: "Other / not sure" },
] as const satisfies readonly QuizOption[]

export const creditHistories = [
  { id: "good", label: "Good - no issues" },
  { id: "fair", label: "A few minor issues" },
  { id: "challenged", label: "Bad credit or past defaults" },
  { id: "unsure", label: "Not sure" },
] as const satisfies readonly QuizOption[]

export const financeAmounts = [
  { id: "under20k", label: "Under $20,000" },
  { id: "20-50k", label: "$20,000 - $50,000" },
  { id: "50-100k", label: "$50,000 - $100,000" },
  { id: "100-150k", label: "$100,000 - $150,000" },
  { id: "150kplus", label: "$150,000+" },
] as const satisfies readonly QuizOption[]

export const quizQuestions = [
  {
    key: "assetType",
    title: "What would you like to finance?",
    options: assetTypes,
  },
  {
    key: "purchaseTimeline",
    title: "When are you looking to buy?",
    options: purchaseTimelines,
  },
  {
    key: "applicantType",
    title: "Which best describes your situation?",
    options: applicantTypes,
  },
  {
    key: "creditHistory",
    title: "How would you describe your credit history?",
    description: "All credit types are welcome. This just helps us match you with the right lenders.",
    options: creditHistories,
  },
  {
    key: "financeAmount",
    title: "Roughly how much would you like to borrow?",
    options: financeAmounts,
  },
] as const

export type QuizAnswerKey = (typeof quizQuestions)[number]["key"]
export type QuizAnswers = Record<QuizAnswerKey, string>

export const answerLabels: Record<QuizAnswerKey, string> = {
  assetType: "Finance Type",
  purchaseTimeline: "Timeline",
  applicantType: "Situation",
  creditHistory: "Credit History",
  financeAmount: "Loan Amount",
}

export function getOptionLabel(key: QuizAnswerKey, id: string) {
  const question = quizQuestions.find((q) => q.key === key)
  return question?.options.find((o) => o.id === id)?.label
}
