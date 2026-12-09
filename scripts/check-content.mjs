#!/usr/bin/env node
/**
 * Build-output content check (part of `npm run check`, after `next build`).
 *
 * Fails if dev-only content reached the production build: scans every file
 * in .next/ (source maps included) except the dev server's output (.next/dev)
 * and caches. Dev-only content:
 * - sample testimonials (content/testimonials.sample.ts, loaded by lib/testimonials.ts);
 * - the hero comparison switch and its two variants (?hero=a / ?hero=b,
 *   components/home/hero/), loaded by app/(site)/page.tsx in dev only.
 *
 * Usage: node scripts/check-content.mjs
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = ".next";
const SKIP = new Set([join(ROOT, "dev"), join(ROOT, "cache")]);
/** Text that only exists in dev-only files (never in a file production code imports). */
const FORBIDDEN = [
  "Sample testimonial",
  "Sample Buyer",
  // Hero variants (HeroShowcase.tsx, HeroArch.tsx): remove once one is chosen.
  "data-hero-variant",
  "Choose a slide",
  "hero-arch-caption",
];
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
  console.error(`check-content: dev-only content found in the production build:\n  ${hits.join("\n  ")}`);
  process.exit(1);
}
console.log(`check-content: ${files} build files scanned, no dev-only content.`);
