import type { Metadata } from "next";
import metadataOverrides from "../data/seo-overrides.json";
import { resolveSiteConfig, canonicalUrl } from "./site-config.mjs";
export const { siteOrigin, productionIndexing } = resolveSiteConfig(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.NEXT_PUBLIC_ALLOW_INDEXING,
  process.env.VERCEL_ENV,
);
export function pageMetadata(title: string, description: string, path: string): Metadata {
  const override = (metadataOverrides as Record<string, { title: string; description: string }>)[
    path
  ];
  title = override?.title ?? title;
  description = override?.description ?? description;
  return {
    title,
    description,
    alternates: { canonical: canonicalUrl(siteOrigin, path) },
    robots: { index: productionIndexing, follow: true },
    openGraph: {
      title,
      description,
      url: canonicalUrl(siteOrigin, path),
      type: "website",
      locale: "en_US",
      siteName: "RealCostTools",
    },
    twitter: { card: "summary", title, description },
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
