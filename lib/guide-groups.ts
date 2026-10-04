import { guides, type Guide } from "./guides";
import { tools, toolGroups } from "./catalog";

// Guides sit under the same four groups as the tools, newest first within each group.
const groupOf = (tool: string) => tools.find((t) => t.id === tool)!.group;
export const guidesByGroup = () =>
  toolGroups
    .map((group) => ({
      group,
      list: guides
        .filter((g) => groupOf(g.tool) === group.id)
        .map((guide, order) => ({ guide, order }))
        .sort((a, b) => b.guide.published.localeCompare(a.guide.published) || a.order - b.order)
        .map((x): Guide => x.guide),
    }))
    .filter((x) => x.list.length > 0);
