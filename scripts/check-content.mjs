#!/usr/bin/env node
/**
 * Build-output content check (part of `npm run check`, after `next build`).
 *
 * Fails if dev-only sample content reached the production build: scans every
 * file in .next/ (source maps included) except the dev server's output (.next/dev) and caches.
 * The samples live in content/testimonials.sample.ts and must only ever be
 * loaded by `npm run dev` (see lib/testimonials.ts).
 *
 * Usage: node scripts/check-content.mjs
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = ".next";
const SKIP = new Set([join(ROOT, "dev"), join(ROOT, "cache")]);
/** Text that only exists in the dev-only samples. */
const FORBIDDEN = ["Sample testimonial", "Sample Buyer"];
const TEXT = /\.(js|mjs|cjs|json|html|rsc|txt|map|css|body|meta|segment)$/i;

if (!existsSync(join(ROOT, "BUILD_ID"))) {
  console.error("check-content: no production build in .next (run `next build` first).");
  process.exit(1);
}

const hits = [];
let files = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (SKIP.has(path)) continue;
    const st = statSync(path);
    if (st.isDirectory()) walk(path);
    else if (TEXT.test(name) || !name.includes(".")) {
      files++;
      const body = readFileSync(path, "utf8");
      for (const s of FORBIDDEN) if (body.includes(s)) hits.push(`${path}: "${s}"`);
    }
  }
}
walk(ROOT);

if (hits.length) {
  console.error(`check-content: dev-only sample content found in the production build:\n  ${hits.join("\n  ")}`);
  process.exit(1);
}
console.log(`check-content: ${files} build files scanned, no sample content.`);
