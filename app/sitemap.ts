import type { MetadataRoute } from "next";
import { properties } from "@/content/properties";
import { SITE_URL } from "@/lib/site";

/** All public pages plus every property. Referenced from robots.txt once indexing is on. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1, changeFrequency: "weekly" },
    { path: "/properties", priority: 0.9, changeFrequency: "weekly" },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
    { path: "/credits", priority: 0.1, changeFrequency: "yearly" },
  ];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p.path}`, changeFrequency: p.changeFrequency, priority: p.priority })),
    ...properties.map((p) => ({ url: `${SITE_URL}/properties/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
