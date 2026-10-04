import Link from "next/link";
import { toolGroups, toolsInGroup, type ToolGroupId } from "@/lib/catalog";
import { ToolIcon, Arrow } from "./brand";

const groupTitle = (id: ToolGroupId) => toolGroups.find((g) => g.id === id)!.title;
const plural = (n: number) => `${n} ${n === 1 ? "calculator" : "calculators"}`;

// Homepage: every tool as an equal card, in group order, so the grid stays full however many
// tools a group has. Each card names its group (docs/PROJECT_MEMORY.md, "Plan for 12 tools").
export function ToolCards() {
  const list = toolGroups.flatMap((g) => toolsInGroup(g.id));
  return (
    <ul className="tool-cards">
      {list.map((t) => (
        <li key={t.id}>
          <Link className="tool-card" href={`/tools/${t.slug}`}>
            <span className="tool-card-top">
              <span className="tool-icon-box">
                <ToolIcon id={t.id} size={24} />
              </span>
              <span className="tool-card-group">{groupTitle(t.group)}</span>
            </span>
            <h3 className="tool-card-title">{t.title}</h3>
            <span className="tool-card-question">{t.question}</span>
            <span className="tool-card-text">{t.description}</span>
            <span className="tool-card-action">
              <span>{t.action}</span>
              <Arrow />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// /tools: one section per group (anchor ids #car-driving, #housing-rent, #home-energy,
// #work-pay), each tool a full-width row, so a group with one tool still looks complete.
export function ToolDirectory() {
  const groups = toolGroups
    .map((group) => ({ group, list: toolsInGroup(group.id) }))
    .filter((g) => g.list.length > 0);
  return (
    <>
      <nav className="group-jump" aria-label="Calculators by area">
        {groups.map(({ group, list }) => (
          <a href={`#${group.id}`} key={group.id}>
            {group.title} <span>{list.length}</span>
          </a>
        ))}
      </nav>
      <div className="tool-groups">
        {groups.map(({ group, list }) => (
          <section
            className="tool-group"
            id={group.id}
            key={group.id}
            aria-labelledby={`${group.id}-title`}
          >
            <div className="tool-group-head">
              <h2 id={`${group.id}-title`}>{group.title}</h2>
              <span>{plural(list.length)}</span>
            </div>
            <ul className="tool-rows">
              {list.map((t) => (
                <li key={t.id}>
                  <Link className="tool-row" href={`/tools/${t.slug}`}>
                    <span className="tool-icon-box">
                      <ToolIcon id={t.id} size={26} />
                    </span>
                    <span className="tool-row-body">
                      <h3 className="tool-row-title">{t.title}</h3>
                      <span className="tool-row-question">{t.question}</span>
                      <span className="tool-row-text">{t.description}</span>
                      <span className="tool-row-unit">{t.unit}</span>
                    </span>
                    <span className="tool-row-action">
                      <span>{t.action}</span>
                      <Arrow />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
