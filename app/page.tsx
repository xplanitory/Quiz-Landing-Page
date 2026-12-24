import { AssetFinanceQuiz } from "@/components/asset-finance-quiz"
import { LegalFooter } from "@/components/legal-footer"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex flex-1 items-center px-4 py-12 md:py-20">
        <div className="mx-auto w-full max-w-4xl">
          <AssetFinanceQuiz />
        </div>
      </main>
      <LegalFooter />
    </div>
  )
}
