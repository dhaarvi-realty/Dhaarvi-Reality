import type { MetadataRoute } from "next";
import { ALLOW_INDEXING } from "@/lib/site";

/** Pre-launch: disallow everything. Phase 6 adds the sitemap once indexing is on. */
export default function robots(): MetadataRoute.Robots {
  return ALLOW_INDEXING
    ? { rules: { userAgent: "*", allow: "/" } }
    : { rules: { userAgent: "*", disallow: "/" } };
}
