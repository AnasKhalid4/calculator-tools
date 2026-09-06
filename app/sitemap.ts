import { siteOrigin } from "@/lib/seo";
import { tools } from "@/lib/catalog";
import { editorialPages } from "@/lib/editorial";
export default function sitemap() {
  const paths = [
    "",
    "/tools",
    "/methodology",
    "/sources",
    ...Object.keys(editorialPages).map((p) => "/" + p),
    ...tools.flatMap((t) => ["/tools/" + t.slug, "/methodology/" + t.methodology]),
  ];
  return paths.map((path) => ({
    url: siteOrigin + path,
    // These pages gained substantive examples/copy. Source and model reviews keep their own dates.
    lastModified:
      path === "" ||
      path === "/tools" ||
      path.startsWith("/tools/") ||
      path === "/about" ||
      path === "/contact" ||
      path === "/privacy" ||
      path === "/terms"
        ? "2026-09-06"
        : "2026-09-05",
  }));
}
