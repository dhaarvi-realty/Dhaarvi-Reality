import type { Testimonial } from "@/lib/types";

// Real buyers only, in their own words, with written consent (consent: true).
// The homepage section stays hidden until there are at least
// MIN_TESTIMONIALS entries. Never write or paraphrase a quote here.
export const MIN_TESTIMONIALS = 3;

export const testimonials: Testimonial[] = [];

/** Real, consented quotes that will be shown. */
export const publishedTestimonials = testimonials.filter((t) => t.consent === true);
/** Whether the homepage section renders (also shifts the next section's number). */
export const showTestimonials = publishedTestimonials.length >= MIN_TESTIMONIALS;
