import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PAGE_QUOTES, pageQuote, publishedTestimonials, testimonials } from "@/content/testimonials";
import { realEstateAgent } from "./schema";

// The approved wording, character for character (12 Dec 2026).
const APPROVED = [
  ["S. Venkat Reddy", "Dhaarvi Realty guided us properly from start to finish. Every question we had got a clear, honest answer."],
  ["S. Ravinder Reddy", "Genuinely valuable service. The team explained every option to us and let us decide at our own pace."],
  ["M. Sudha", "We wanted someone we could trust with such a big decision. Dhaarvi's guidance made the whole process easy for us."],
  ["Faizal", "Clear advice, quick replies and real support whenever we needed it."],
  ["Yadaiah", "Proper guidance at every step. I'd recommend Dhaarvi Realty to anyone looking for property in Hyderabad."],
  ["V. Sri Hari", "Valuable service and honest guidance. The team made sure we understood everything before we went ahead."],
];

describe("Client testimonials", () => {
  it("are exactly the approved quotes and names", () => {
    expect(testimonials.map((t) => [t.name, t.quote])).toEqual(APPROVED);
  });

  it("every entry has an explicit consent flag; only consent: true is published", () => {
    for (const t of testimonials) expect(typeof t.consent).toBe("boolean");
    expect(publishedTestimonials).toEqual(testimonials.filter((t) => t.consent === true));
    expect(publishedTestimonials.map((t) => t.name)).toEqual(APPROVED.map(([n]) => n));
  });

  it("carry no subtitle, project, photo or rating", () => {
    for (const t of testimonials) expect(Object.keys(t).sort()).toEqual(["consent", "name", "quote"]);
  });

  it("About and Contact quotes are published, short entries", () => {
    for (const page of Object.keys(PAGE_QUOTES) as (keyof typeof PAGE_QUOTES)[]) {
      const q = pageQuote(page);
      expect(q?.consent).toBe(true);
      expect(q!.quote.length).toBeLessThanOrEqual(110);
    }
    expect(pageQuote("about")?.name).not.toBe(pageQuote("contact")?.name);
  });

  it("no Review or AggregateRating structured data anywhere", () => {
    const agent = JSON.stringify(realEstateAgent());
    expect(agent).not.toMatch(/review|aggregateRating|ratingValue/i);
    expect(readFileSync("lib/schema.ts", "utf8")).not.toMatch(/"Review"|AggregateRating|aggregateRating/);
  });
});
