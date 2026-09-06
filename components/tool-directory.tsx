import Link from "next/link";
import { tools } from "@/lib/catalog";
import { ToolIcon, Arrow } from "./brand";
export function ToolDirectory() {
  return (
    <div className="tool-directory">
      {tools.map((t) => (
        <Link className="tool-tile" href={`/tools/${t.slug}`} key={t.id}>
          <div className="tile-top">
            <span className="eyebrow">
              {t.number} / {t.category}
            </span>
            <ToolIcon id={t.id} />
          </div>
          <h2>{t.title}</h2>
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
  );
}
