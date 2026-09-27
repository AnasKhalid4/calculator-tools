import { ToolDirectory } from "@/components/tool-directory";
import { TrustRow } from "@/components/brand";
import { RecentCalculations } from "@/components/local-data";
import { pageMetadata } from "@/lib/seo";
import { GuideLinks } from "@/components/guide-links";
export const metadata = pageMetadata(
  "Free Cost Calculators: Driving, Housing, Energy & Work",
  "Free U.S. calculators for driving, housing, home energy and work: car repair vs. replacement, trip gas cost, rent and move-in cash, electricity, commuting and pay.",
  "/tools",
);
export default function ToolsPage() {
  return (
    <main id="main" tabIndex={-1} className="shell directory-page">
      <div className="page-heading">
        <p className="eyebrow">THE TOOLS</p>
        <h1>Free calculators for everyday costs.</h1>
        <p>
          Compare costs in four parts of life: driving, housing and rent, home energy, and work.
          Each tool uses U.S. dollars and shows the math behind your result.
        </p>
        <TrustRow />
      </div>
      <ToolDirectory />
      <RecentCalculations />
      <GuideLinks />
    </main>
  );
}
