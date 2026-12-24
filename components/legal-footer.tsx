import { business } from "@/lib/business"

export function LegalFooter() {
  return (
    <footer className="border-t border-border py-6">
      <p className="container mx-auto px-4 text-center text-xs leading-relaxed text-muted-foreground text-pretty">
        {"Credit services provided by "}
        {business.legalName}
        {`, ABN ${business.abn}. Credit Representative Number ${business.creditRepNumber}. FBAA Member No. ${business.fbaaMemberNumber}.`}
      </p>
    </footer>
  )
}
