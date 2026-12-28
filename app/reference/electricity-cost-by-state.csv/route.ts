import { stateCsv } from "@/lib/electricity-state-guide";

// The state electricity guide's table as a download, built from the same data as the page.
export const dynamic = "force-static";
export function GET() {
  return new Response(stateCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="electricity-cost-by-state.csv"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
