import Link from "next/link";
import { toolGroups, toolsInGroup } from "@/lib/catalog";
import { ToolIcon, Arrow } from "./brand";
// Every tool, grouped by the part of life it covers (docs/PROJECT_MEMORY.md, "Plan for 12 tools").
// A group with fewer than four tools leaves its row short.
export function ToolDirectory() {
  return (
    <div className="tool-groups">
      {toolGroups.map((group) => {
        const list = toolsInGroup(group.id);
        if (list.length === 0) return null;
        return (
          <section
            className="tool-group"
            id={group.id}
            key={group.id}
            aria-labelledby={`${group.id}-title`}
          >
            <h2 className="tool-group-title" id={`${group.id}-title`}>
              {group.title}
            </h2>
            <div className="tool-directory">
              {list.map((t) => (
                <Link className="tool-tile" href={`/tools/${t.slug}`} key={t.id}>
                  <div className="tile-top">
                    <span className="eyebrow">
                      {t.number} / {t.category}
                    </span>
                    <ToolIcon id={t.id} />
                  </div>
                  <h3 className="tile-title">{t.title}</h3>
                  <p className="tile-question">{t.question}</p>
                  <p className="muted">{t.description}</p>
                  <div className="tile-bottom">
                    <span>{t.action}</span>
                    <Arrow />
                  </div>
                  <span className="tile-unit">{t.unit}</span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
