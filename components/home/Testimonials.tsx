"use client";

import { useState } from "react";
import type { Testimonial } from "@/lib/types";
import { publishedTestimonials, showTestimonials } from "@/content/testimonials";
import { FadeUp } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className="flex w-[300px] shrink-0 flex-col justify-between rounded-sm bg-white p-7 md:w-[400px] md:p-9">
      <div>
        <span aria-hidden className="font-display text-5xl leading-none text-gold-light">
          &ldquo;
        </span>
        <blockquote className="mt-2 font-display text-xl leading-snug text-olive italic md:text-2xl">{t.quote}</blockquote>
      </div>
      <figcaption className="mt-8 border-t border-espresso/10 pt-5">
        <p className="text-sm font-medium text-espresso">{t.name}</p>
        <p className="mt-1 text-[11px] tracking-tagline text-taupe uppercase">{`${t.purchase} · ${t.year}`}</p>
      </figcaption>
    </figure>
  );
}

/** One marquee row. The list is rendered twice for a seamless loop; the copy is hidden from assistive tech. */
function Row({ items, reverse, paused }: { items: Testimonial[]; reverse?: boolean; paused: boolean }) {
  return (
    <div className="overflow-hidden motion-reduce:overflow-x-auto motion-reduce:snap-x motion-reduce:pb-4" data-lenis-prevent-wheel>
      <div className={`marquee gap-5 md:gap-6 ${reverse ? "marquee-reverse" : ""} ${paused ? "marquee-paused" : ""}`}>
        <ul className="flex gap-5 md:gap-6">
          {items.map((t, i) => (
            <li key={i} className="motion-reduce:snap-start">
              <Card t={t} />
            </li>
          ))}
        </ul>
        <ul aria-hidden className="flex gap-5 motion-reduce:hidden md:gap-6">
          {items.map((t, i) => (
            <li key={i}>
              <Card t={t} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Section 11: two marquees moving in opposite directions; pause on hover, focus or button. */
export function Testimonials() {
  const [paused, setPaused] = useState(false);
  // Hidden until enough real, consented quotes exist (see content/testimonials.ts).
  if (!showTestimonials) return null;
  const items = publishedTestimonials;

  const half = Math.ceil(items.length / 2);
  const first = items.slice(0, half);
  const second = items.slice(half);

  return (
    <section aria-label="Testimonials" className="overflow-hidden bg-sand py-24 md:py-36">
      <div className="container-site flex flex-wrap items-end justify-between gap-8">
        <SectionHeading number="07" tone="sand" eyebrow="Client stories" title={["In their", "own words."]} />
        <FadeUp>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="inline-flex items-center gap-3 rounded-sm px-1 py-2 text-xs font-semibold tracking-[0.18em] text-clay uppercase transition-colors duration-500 hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-sand motion-reduce:hidden"
          >
            <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full ring-1 ring-clay">
              {paused ? (
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor">
                  <path d="M3 1.5v9l7.5-4.5z" />
                </svg>
              ) : (
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor">
                  <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />
                </svg>
              )}
            </span>
            {paused ? "Play" : "Pause"}
          </button>
        </FadeUp>
      </div>

      <div className="marquee-group mt-14 space-y-5 md:mt-20 md:space-y-6">
        <Row items={first} paused={paused} />
        <Row items={second} reverse paused={paused} />
      </div>
    </section>
  );
}
