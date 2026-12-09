import type { Testimonial } from "@/lib/types";
import { publishedTestimonials } from "@/content/testimonials";

/** `badge` is set only for the dev-only samples. */
export type TestimonialSet = { items: Testimonial[]; badge?: string };

/**
 * What the homepage Testimonials section shows (server only).
 * - Real, consented quotes when there are any.
 * - In `npm run dev` only, with none: the fake samples, marked as such.
 *   `process.env.NODE_ENV` is inlined at build time, so in a production
 *   build this branch and the sample file are dropped entirely
 *   (scripts/check-content.mjs verifies it).
 *   SAMPLE_TESTIMONIALS=<n> (dev only) shows the first n samples, to test
 *   the 1–2 / 3–5 / 6+ layouts.
 * - Otherwise nothing: the section is hidden.
 */
export async function getTestimonials(): Promise<TestimonialSet> {
  if (publishedTestimonials.length > 0) return { items: publishedTestimonials };
  if (process.env.NODE_ENV === "development") {
    const { sampleTestimonials, SAMPLE_BADGE } = await import("@/content/testimonials.sample");
    const n = Number(process.env.SAMPLE_TESTIMONIALS);
    return { items: Number.isInteger(n) && n >= 0 ? sampleTestimonials.slice(0, n) : sampleTestimonials, badge: SAMPLE_BADGE };
  }
  return { items: [] };
}
