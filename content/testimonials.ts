import type { Testimonial } from "@/lib/types";

// Real customers of Dhaarvi Realty, in their own words: each approved their
// own wording and gave permission to publish (confirmed 12 Dec 2026). Never
// write, edit or paraphrase a quote here. Only entries with consent: true are
// shown; keep consent: false while permission is pending. No subtitles,
// project names, photos or ratings. How to add one: docs/CONTENT.md.
// With no published entries the homepage section is hidden (in `npm run dev`
// clearly marked samples show instead: content/testimonials.sample.ts).
export const testimonials: Testimonial[] = [
  {
    quote: "Dhaarvi Realty guided us properly from start to finish. Every question we had got a clear, honest answer.",
    name: "S. Venkat Reddy",
    consent: true,
  },
  {
    quote: "Genuinely valuable service. The team explained every option to us and let us decide at our own pace.",
    name: "S. Ravinder Reddy",
    consent: true,
  },
  {
    quote: "We wanted someone we could trust with such a big decision. Dhaarvi's guidance made the whole process easy for us.",
    name: "M. Sudha",
    consent: true,
  },
  {
    quote: "Clear advice, quick replies and real support whenever we needed it.",
    name: "Faizal",
    consent: true,
  },
  {
    quote: "Proper guidance at every step. I'd recommend Dhaarvi Realty to anyone looking for property in Hyderabad.",
    name: "Yadaiah",
    consent: true,
  },
  {
    quote: "Valuable service and honest guidance. The team made sure we understood everything before we went ahead.",
    name: "V. Sri Hari",
    consent: true,
  },
];

/** Real, consented quotes that will be shown. */
export const publishedTestimonials = testimonials.filter((t) => t.consent === true);

/**
 * One short quote on /about (under the founder story) and one in the /contact
 * "What happens next" panel, by name. Hidden when that entry isn't published.
 */
export const PAGE_QUOTES = { about: "S. Venkat Reddy", contact: "Faizal" } as const;

export function pageQuote(page: keyof typeof PAGE_QUOTES): Testimonial | null {
  return publishedTestimonials.find((t) => t.name === PAGE_QUOTES[page]) ?? null;
}
