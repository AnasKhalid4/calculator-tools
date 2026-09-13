import { siteOrigin } from "@/lib/seo";
import publicPages from "@/data/public-pages.json";
import { guides } from "@/lib/guides";
export default function sitemap() {
  return publicPages.map(({ path, modified }) => {
    const pageGuides = guides.filter(
      (guide) => path === "/guides" || path === `/guides/${guide.slug}`,
    );
    return {
      url: new URL(path, siteOrigin).href,
      // Content dates are explicit; builds do not imply an editorial or model review.
      lastModified: modified,
      ...(pageGuides.length > 0 && {
        images: pageGuides.flatMap((guide) =>
          guide.image ? [new URL(guide.image.src, siteOrigin).href] : [],
        ),
      }),
    };
  });
}
