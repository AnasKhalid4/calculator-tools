import Link from "next/link";
import { guidesByGroup } from "@/lib/guide-groups";
import { Arrow } from "./brand";

// Every guide, in the tools' four groups (newest first), as a compact index.
export function GuideLinks() {
  const groups = guidesByGroup();
  const total = groups.reduce((n, g) => n + g.list.length, 0);
  return (
    <section className="guide-index" aria-labelledby="decision-guides-heading">
      <div className="section-head">
        <div>
          <p className="eyebrow">DECISION GUIDES</p>
          <h2 id="decision-guides-heading">Guides that answer one question each</h2>
          <p className="section-head-text">
            The answer first, then tables you can look yourself up in and links to the official
            figures.
          </p>
        </div>
        <Link className="text-link" href="/guides">
          All {total} guides <Arrow />
        </Link>
      </div>
      <div className="guide-index-groups">
        {groups.map(({ group, list }) => (
          <div className="guide-index-group" key={group.id}>
            <h3>{group.title}</h3>
            <ul>
              {list.map((guide) => (
                <li key={guide.slug}>
                  <Link href={`/guides/${guide.slug}`}>{guide.heading}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
