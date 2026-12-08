import { NextResponse, type NextRequest } from "next/server";
import { GATED_HOSTS, GATE_HEADER, LAUNCH_PATH, PREVIEW_COOKIE, PREVIEW_PARAM, launchTime, previewToken } from "@/lib/launch";

const PREVIEW_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
let warned = false;

/**
 * Launch gate (see lib/launch.ts). On dhaarvirealty.in and www only, before
 * LAUNCH_AT, every page request is rewritten to /launching (the URL stays
 * the same). Proxy runs before Vercel's CDN cache, so a cached full page is
 * never served early; gated responses are also marked no-store.
 * ?preview=<LAUNCH_PREVIEW_KEY> sets an httpOnly cookie that skips the gate.
 */
export async function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { pathname } = request.nextUrl;
  if (!GATED_HOSTS.has(host)) return NextResponse.next();

  const at = launchTime();
  if (at === null && process.env.LAUNCH_AT && !warned) {
    warned = true;
    console.warn("[launch] LAUNCH_AT is not a valid ISO time with an offset; the gate is off:", process.env.LAUNCH_AT);
  }
  const gateOn = at !== null && Date.now() < at;

  if (!gateOn) {
    // After launch (or with no LAUNCH_AT) the holding page isn't reachable on the real domain.
    if (pathname === LAUNCH_PATH) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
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
      const res = NextResponse.next();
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
