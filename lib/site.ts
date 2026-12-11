/** Production origin. Used for metadataBase, canonical URLs, sitemap and OG images. No trailing slash. */
export const SITE_URL = "https://dhaarvirealty.in";

/**
 * Search indexing switch. Until NEXT_PUBLIC_ALLOW_INDEXING is exactly "true"
 * (set in Vercel at launch, Phase 6), every page sends robots
 * noindex,nofollow and robots.txt disallows everything.
 */
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
