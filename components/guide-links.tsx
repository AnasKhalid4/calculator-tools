import Link from "next/link";
import { guides } from "@/lib/guides";

export function GuideLinks() {
  return (
    <section className="guide-links" aria-labelledby="decision-guides-heading">
      <h2 id="decision-guides-heading">Work through the decision</h2>
      <p>Check what belongs in the calculation before using your own numbers.</p>
      <ul>
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link href={`/guides/${guide.slug}`}>{guide.heading}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
