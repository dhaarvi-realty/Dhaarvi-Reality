import type { MetadataRoute } from "next";
import { properties } from "@/content/properties";
import { CONTENT_UPDATED, PAGES, canonicalUrl } from "@/lib/seo";
import { CATEGORY_PAGES, liveCategoryPages } from "@/lib/category";

/**
 * Every public page (lib/seo.ts PAGES), the category pages that exist
 * (/plots, /commercial: only with listings) and every project, on
 * https://dhaarvirealty.in. /launching, /tokens and 404s are never listed.
 * Referenced from robots.txt once indexing is on.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(CONTENT_UPDATED);
  return [
    ...Object.values(PAGES).map((p) => ({ url: canonicalUrl(p.path), lastModified, changeFrequency: p.changeFrequency, priority: p.priority })),
    ...liveCategoryPages().map((c) => ({
      url: canonicalUrl(CATEGORY_PAGES[c].path),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...properties.map((p) => ({
      url: canonicalUrl(`/properties/${p.slug}`),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
