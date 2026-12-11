/** Production origin. Used for metadataBase, canonical URLs, sitemap and OG images. No trailing slash. */
export const SITE_URL = "https://dhaarvirealty.in";

/**
 * Search indexing switch. Until NEXT_PUBLIC_ALLOW_INDEXING is exactly "true"
 * (set in Vercel at launch, Phase 6), every page sends robots
 * noindex,nofollow and robots.txt disallows everything.
 */
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

/** Internal twin of /properties for /properties?type=<category> (proxy.ts rewrite; never a public address). */
export const TYPE_TWIN_PREFIX = "/properties-by-type/";

/**
 * The address a visitor sees for a route path. The twin is prerendered under
 * its internal path but always shown as /properties, so path-based UI
 * (header style, active link, WhatsApp button, filter URLs) must use this
 * to render the same on the server and in the browser.
 */
export const publicPath = (pathname: string) => (pathname.startsWith(TYPE_TWIN_PREFIX) ? "/properties" : pathname);
