import type { Testimonial } from "@/lib/types";

// PLACEHOLDER testimonials for layout review only. Real quotes need the
// client's permission (SPEC 8). Never write invented quotes here.
export const testimonials: Testimonial[] = Array.from({ length: 6 }, (_, i) => ({
  name: `[PLACEHOLDER] Client ${i + 1}`,
  place: "[PLACEHOLDER] City",
  quote:
    i % 2 === 0
      ? "[PLACEHOLDER] Testimonial quote. A couple of sentences in the client's own words about how Dhaarvi helped."
      : "[PLACEHOLDER] Short testimonial quote.",
}));
