#!/usr/bin/env node
/**
 * Post-build content check (part of `npm run check`).
 *
 * Starts the production build (`next start`), crawls every internal page
 * link from "/" and the sitemap, and fails if:
 *   - any rendered page contains a placeholder or sample marker,
 *   - any internal link or local asset doesn't return 2xx/3xx,
 *   - a retired placeholder URL doesn't return 404.
 *
 * Usage: node scripts/check-site.mjs   (after `next build`)
 */
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = Number(process.env.CHECK_PORT ?? 3123);
const BASE = `http://localhost:${PORT}`;

/** Strings that must never reach rendered output. */
const FORBIDDEN = [/Sample testimonial/i, /Sample Buyer/i, /\[PLACEHOLDER\]/i, /\(sample photo\)/i, /placeholder-residence/i, /lorem ipsum/i];

/** Old placeholder URLs that must be gone. */
const MUST_404 = ["/properties/placeholder-residence-1", "/properties/placeholder-residence-4"];

const MAX_PAGES = 400;

function startServer() {
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NODE_ENV: "production" },
  });
  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  return { child, log: () => log };
}

async function waitForServer() {
  for (let i = 0; i < 120; i++) {
    try {
      const res = await fetch(`${BASE}/robots.txt`);
      if (res.ok) return;
    } catch {}
    await sleep(500);
  }
  throw new Error("next start did not come up within 60s");
}

/** Internal page links and local asset URLs found in an HTML document. */
function extract(html) {
  const pages = new Set();
  const assets = new Set();
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const url = href.replace(/&amp;/g, "&");
    if (url.startsWith("/") && !url.startsWith("//")) pages.add(url.split("#")[0] || "/");
  }
  for (const [, src] of html.matchAll(/\s(?:src|href)="(\/(?:brand|sample|projects|areas|partners|images)\/[^"?#]+)"/g)) assets.add(src);
  return { pages, assets };
}

async function sitemapUrls() {
  const res = await fetch(`${BASE}/sitemap.xml`);
  if (!res.ok) return [];
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname);
}

async function main() {
  const server = startServer();
  const failures = [];
  try {
    await waitForServer();

    const queue = ["/", "/properties", "/about", "/contact", "/privacy", "/terms", ...(await sitemapUrls())];
    const seen = new Set();
    const assets = new Set();

    while (queue.length && seen.size < MAX_PAGES) {
      const path = queue.shift();
      if (seen.has(path)) continue;
      seen.add(path);
      const res = await fetch(BASE + path, { redirect: "manual" });
      if (res.status >= 400) {
        failures.push(`${res.status}  ${path}`);
        continue;
      }
      if (!(res.headers.get("content-type") ?? "").includes("text/html")) continue;
      const html = await res.text();
      for (const re of FORBIDDEN) {
        const m = html.match(re);
        if (m) {
          const at = html.indexOf(m[0]);
          failures.push(`placeholder "${m[0]}" on ${path}: …${html.slice(Math.max(0, at - 60), at + 60).replace(/\s+/g, " ")}…`);
        }
      }
      const found = extract(html);
      for (const p of found.pages) if (!seen.has(p)) queue.push(p);
      for (const a of found.assets) assets.add(a);
    }

    for (const a of assets) {
      const res = await fetch(BASE + a, { method: "HEAD" });
      if (!res.ok) failures.push(`${res.status}  asset ${a}`);
    }

    for (const path of MUST_404) {
      const res = await fetch(BASE + path, { redirect: "manual" });
      if (res.status !== 404) failures.push(`expected 404, got ${res.status}  ${path}`);
    }

    console.log(`Checked ${seen.size} pages and ${assets.size} assets.`);
  } finally {
    server.child.kill();
  }

  if (failures.length) {
    console.error(`\n${failures.length} problem(s):\n  ${failures.join("\n  ")}`);
    process.exit(1);
  }
  console.log("No placeholders, broken links or missing assets.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
