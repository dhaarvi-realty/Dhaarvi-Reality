import type { Testimonial } from "@/lib/types";

/**
 * DEV ONLY: clearly fake testimonials for design review.
 *
 * Loaded by lib/testimonials.ts only when NODE_ENV === "development" AND
 * content/testimonials.ts has no published entries. Production builds never
 * import this file (scripts/check-content.mjs fails the build check if any of
 * this text reaches the build output). Never copy these into testimonials.ts.
 *
 * Quote lengths vary on purpose (one very short, one long) to test the layout.
 */
/** Badge shown on the section while samples are showing (kept here so it never ships). */
export const SAMPLE_BADGE = "Sample testimonials — dev only";

export const sampleTestimonials: Testimonial[] = [
  {
    quote: "Sample testimonial: clear advice from the first call to the keys, and no pressure at any point.",
    name: "Sample Buyer 1",
    purchase: "3 BHK, Sample Project",
    year: 2026,
    consent: true,
  },
  {
    quote: "Sample testimonial: short and simple.",
    name: "Sample Buyer 2",
    purchase: "3 BHK, Sample Project",
    year: 2026,
    consent: true,
  },
  {
    quote:
      "Sample testimonial: this is the long one, written to test how the card copes with a lot of text. We compared several projects over a few weekends, visited each site with the team, went through the floor plans and the payment schedule line by line, and only then decided. The card should still look balanced next to the short quotes.",
    name: "Sample Buyer 3",
    purchase: "3 BHK, Sample Project",
    year: 2026,
    consent: true,
  },
  {
    quote: "Sample testimonial: they explained the documents patiently and answered every question we had about possession.",
    name: "Sample Buyer 4",
    purchase: "3 BHK, Sample Project",
    year: 2026,
    consent: true,
  },
  {
    quote: "Sample testimonial: honest about which options suited our budget, and which didn't.",
    name: "Sample Buyer 5",
    purchase: "3 BHK, Sample Project",
    year: 2026,
    consent: true,
  },
  {
    quote: "Sample testimonial: site visits were well planned, and we always knew what the next step was.",
    name: "Sample Buyer 6",
    purchase: "3 BHK, Sample Project",
    year: 2026,
    consent: true,
  },
];
