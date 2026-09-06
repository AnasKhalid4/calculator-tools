import { siteOrigin, productionIndexing } from "@/lib/seo";
import { crawlerRules } from "@/lib/site-config.mjs";
export default function robots() {
  return {
    rules: crawlerRules(productionIndexing),
    sitemap: siteOrigin + "/sitemap.xml",
  };
}
