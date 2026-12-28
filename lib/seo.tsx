import type { Metadata } from "next";
import metadataOverrides from "../data/seo-overrides.json";
import { resolveSiteConfig, canonicalUrl } from "./site-config.mjs";
import { author } from "./author";
export const { siteOrigin, productionIndexing } = resolveSiteConfig(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.NEXT_PUBLIC_ALLOW_INDEXING,
  process.env.VERCEL_ENV,
);
/** Stable ids that tie the person and the site together across every page's structured data. */
export const personId = `${siteOrigin}/about#person`;
export const organizationId = `${siteOrigin}/#organization`;
/** The site and its author, as every page's structured data names them. */
export const publisherRef = {
  "@type": "Organization",
  "@id": organizationId,
  name: "RealCostTools",
  url: siteOrigin,
};
export const authorRef = {
  "@type": "Person",
  "@id": personId,
  name: author.name,
  url: siteOrigin + author.path,
};

type ShareImage = { src: string; width: number; height: number; alt: string };
// Shown when a page is shared and it has no picture of its own.
const defaultImage: ShareImage = {
  src: "/images/home-hero-section-1200.webp",
  width: 1200,
  height: 675,
  alt: "Apartment moving boxes and keys, a car and commute route, and home electricity costs.",
};
export function pageMetadata(
  title: string,
  description: string,
  path: string,
  {
    type = "website",
    image = defaultImage,
  }: { type?: "website" | "article"; image?: ShareImage } = {},
): Metadata {
  const override = (metadataOverrides as Record<string, { title: string; description: string }>)[
    path
  ];
  title = override?.title ?? title;
  description = override?.description ?? description;
  const images = [
    { url: siteOrigin + image.src, width: image.width, height: image.height, alt: image.alt },
  ];
  return {
    title,
    description,
    alternates: { canonical: canonicalUrl(siteOrigin, path) },
    robots: { index: productionIndexing, follow: true },
    openGraph: {
      title,
      description,
      url: canonicalUrl(siteOrigin, path),
      type,
      locale: "en_US",
      siteName: "RealCostTools",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
export function JsonLd({ value }: { value: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replaceAll("<", "\\u003c") }}
    />
  );
}
