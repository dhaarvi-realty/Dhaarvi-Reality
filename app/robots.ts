import type { MetadataRoute } from "next";
import { ALLOW_INDEXING, SITE_URL } from "@/lib/site";
import { LAUNCHING } from "@/lib/seo";

/**
 * Pre-launch (NEXT_PUBLIC_ALLOW_INDEXING not "true"): disallow everything.
 * At launch: allow all but the holding and swatch pages and the internal
 * /properties-by-type twin (reached only through /properties?type=…), and point to the sitemap.
 */
export function robotsRules(allowIndexing: boolean): MetadataRoute.Robots {
  return allowIndexing
    ? { rules: { userAgent: "*", allow: "/", disallow: [LAUNCHING.path, "/tokens", "/properties-by-type/"] }, sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL }
    : { rules: { userAgent: "*", disallow: "/" } };
}

export default function robots(): MetadataRoute.Robots {
  return robotsRules(ALLOW_INDEXING);
}
