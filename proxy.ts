import { NextResponse, type NextRequest } from "next/server";
import { GATED_HOSTS, GATE_HEADER, LAUNCH_PATH, PREVIEW_COOKIE, PREVIEW_PARAM, launchTime, previewToken } from "@/lib/launch";
import { properties } from "@/content/properties";
import { robotsHeaderFor } from "@/lib/seo";
import { propertiesTypeRewrite } from "@/lib/filters";
import { TYPE_TWIN_PREFIX } from "@/lib/site";

const PROPERTY_SLUGS = new Set(properties.map((p) => p.slug));
const PROPERTY_PATH = /^\/properties\/([^/]+)\/?$/;
/**
 * Unknown /properties/<slug> → real 404. With Cache Components the page's
 * notFound() runs after the shell has streamed with a 200, so the check has
 * to happen here (Next docs: loading.js → Status codes). Rewriting to a path
 * no route matches renders app/not-found.tsx with a 404 status.
 */
function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

function pageResponse(request: NextRequest, init?: Parameters<typeof NextResponse.next>[0]) {
  const m = PROPERTY_PATH.exec(request.nextUrl.pathname);
  // Unknown property slug, or a direct visit to the internal /properties?type= twin.
  if ((m && !PROPERTY_SLUGS.has(safeDecode(m[1]))) || request.nextUrl.pathname.startsWith(TYPE_TWIN_PREFIX)) {
    return NextResponse.rewrite(new URL("/__not-found", request.url), { status: 404 });
  }
  const twin = propertiesTypeRewrite(request.nextUrl.pathname, request.nextUrl.searchParams);
  if (twin) {
    const url = request.nextUrl.clone();
    url.pathname = twin;
    return NextResponse.rewrite(url, init);
  }
  return NextResponse.next(init);
}

const PREVIEW_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
let warned = false;

/**
 * Duplicate-site guard: every host except dhaarvirealty.in (the *.vercel.app
 * deployment URLs, www, localhost) answers with X-Robots-Tag noindex,
 * nofollow, whatever NEXT_PUBLIC_ALLOW_INDEXING says. Covers page requests
 * (the matcher below); static files aren't pages and carry no tag.
 */
export async function proxy(request: NextRequest) {
  const res = await route(request);
  const robots = robotsHeaderFor(request.headers.get("host"));
  if (robots) res.headers.set("X-Robots-Tag", robots);
  return res;
}

/**
 * Launch gate (see lib/launch.ts). On dhaarvirealty.in and www only, before
 * LAUNCH_AT, every page request is rewritten to /launching (the URL stays
 * the same). Proxy runs before Vercel's CDN cache, so a cached full page is
 * never served early; gated responses are also marked no-store.
 * ?preview=<LAUNCH_PREVIEW_KEY> sets an httpOnly cookie that skips the gate.
 */
async function route(request: NextRequest): Promise<NextResponse> {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { pathname } = request.nextUrl;
  if (!GATED_HOSTS.has(host)) return pageResponse(request);

  const at = launchTime();
  if (at === null && process.env.LAUNCH_AT && !warned) {
    warned = true;
    console.warn("[launch] LAUNCH_AT is not a valid ISO time with an offset; the gate is off:", process.env.LAUNCH_AT);
  }
  const gateOn = at !== null && Date.now() < at;

  if (!gateOn) {
    // After launch (or with no LAUNCH_AT) the holding page isn't reachable on the real domain.
    if (pathname === LAUNCH_PATH) return NextResponse.redirect(new URL("/", request.url));
    return pageResponse(request);
  }

  const key = process.env.LAUNCH_PREVIEW_KEY;
  if (key) {
    const token = await previewToken(key);

    // Right key in the URL: set the cookie and drop the key from the address bar.
    const offered = request.nextUrl.searchParams.get(PREVIEW_PARAM);
    if (offered !== null && offered === key) {
      const clean = request.nextUrl.clone();
      clean.searchParams.delete(PREVIEW_PARAM);
      const res = NextResponse.redirect(clean);
      res.cookies.set(PREVIEW_COOKIE, token, {
        httpOnly: true,
        secure: request.nextUrl.protocol === "https:",
        sameSite: "lax",
        path: "/",
        maxAge: PREVIEW_MAX_AGE,
      });
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    }

    if (request.cookies.get(PREVIEW_COOKIE)?.value === token) {
      const res = pageResponse(request);
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    }
  }

  const res = NextResponse.rewrite(new URL(LAUNCH_PATH, request.url));
  res.headers.set("Cache-Control", "private, no-store, max-age=0");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set(GATE_HEADER, "on");
  return res;
}

export const config = {
  matcher: [
    /*
     * Page requests only. Skip Next assets, API routes, metadata files,
     * public folders and anything with a file extension.
     */
    "/((?!_next/static|_next/image|api/|robots\\.txt|sitemap\\.xml|favicon|brand/|images/|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
