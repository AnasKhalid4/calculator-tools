import { ToolDirectory } from "@/components/tool-directory";
import { TrustRow } from "@/components/brand";
import { RecentCalculations } from "@/components/local-data";
import { pageMetadata } from "@/lib/seo";
import { GuideLinks } from "@/components/guide-links";
export const metadata = pageMetadata(
  "Free Cost Calculators: Car, Rent, Electricity & Commute",
  "Choose a free U.S. calculator for car repair vs. replacement, rent affordability and move-in costs, appliance electricity, or hybrid commuting expenses.",
  "/tools",
);
export default function ToolsPage() {
  return (
    <main id="main" tabIndex={-1} className="shell directory-page">
      <div className="page-heading">
        <p className="eyebrow">THE TOOLS</p>
        <h1>Free calculators for everyday costs.</h1>
        <p>
          Compare car ownership, rent and move-in cash, appliance electricity, and commuting. Each
          tool uses U.S. dollars and shows the math behind your result.
        </p>
        <TrustRow />
      </div>
      <ToolDirectory />
      <RecentCalculations />
      <GuideLinks />
    </main>
  );
}
