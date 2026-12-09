import type { MetadataRoute } from "next";
import { ALLOW_INDEXING, SITE_URL } from "@/lib/site";

/**
 * Pre-launch (NEXT_PUBLIC_ALLOW_INDEXING not "true"): disallow everything.
 * At launch: allow all but the holding and swatch pages, and point to the sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return ALLOW_INDEXING
    ? { rules: { userAgent: "*", allow: "/", disallow: ["/launching", "/tokens"] }, sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL }
    : { rules: { userAgent: "*", disallow: "/" } };
}
