import { siteOrigin } from "@/lib/seo";
import publicPages from "@/data/public-pages.json";
export default function sitemap() {
  return publicPages.map(({ path, modified }) => ({
    url: new URL(path, siteOrigin).href,
    // Content dates are explicit; builds do not imply an editorial or model review.
    lastModified: modified,
  }));
}
