import type { Testimonial } from "@/lib/types";

// Real buyers only, in their own words, with written consent. Never write,
// edit or paraphrase a quote here. Only entries with consent: true are shown;
// keep consent: false while permission is pending. How to add one: docs/CONTENT.md.
// With no published entries the homepage section is hidden (in `npm run dev`
// clearly marked samples show instead: content/testimonials.sample.ts).
export const testimonials: Testimonial[] = [];

/** Real, consented quotes that will be shown. */
export const publishedTestimonials = testimonials.filter((t) => t.consent === true);
