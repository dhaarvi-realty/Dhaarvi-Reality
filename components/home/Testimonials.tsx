"use client";

import { useState } from "react";
import Image from "next/image";
import type { Testimonial } from "@/lib/types";
import type { TestimonialSet } from "@/lib/testimonials";
import { FadeUp } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";

function Card({ t, className = "w-[300px] shrink-0 md:w-[400px]" }: { t: Testimonial; className?: string }) {
  return (
    <figure className={`flex h-full flex-col justify-between rounded-sm bg-white p-7 md:p-9 ${className}`}>
      <div>
        <span aria-hidden className="font-display text-5xl leading-none text-gold-light">
          &ldquo;
        </span>
        {/* Quotes are never shortened; a long one is set a size smaller so its row stays compact. */}
        <blockquote
          className={`mt-2 font-display leading-snug text-olive italic ${t.quote.length > 220 ? "text-lg md:text-xl" : "text-xl md:text-2xl"}`}
        >
          {t.quote}
        </blockquote>
      </div>
      <figcaption className="mt-8 flex items-center gap-4 border-t border-espresso/10 pt-5">
        {t.photo && (
          <Image src={t.photo.src} alt="" width={44} height={44} sizes="44px" className="h-11 w-11 shrink-0 rounded-full object-cover" />
        )}
        <div>
          <p className="text-sm font-medium text-espresso">{t.name}</p>
          <p className="mt-1 text-[11px] tracking-tagline text-taupe uppercase">{`${t.purchase} · ${t.year}`}</p>
        </div>
      </figcaption>
    </figure>
  );
}

/** Cards per marquee half: enough to be wider than a 1440px+ screen, so the loop never shows a gap. */
const MIN_PER_HALF = 8;

/**
 * One marquee row. Each half repeats the list until it is wide enough, and
 * the second half makes the loop seamless; only the first copy of the list
 * is exposed to assistive tech. Reduced motion: no animation, a scrollable
 * row of the list once.
 */
function Row({ items, reverse, paused }: { items: Testimonial[]; reverse?: boolean; paused: boolean }) {
  const reps = Math.max(1, Math.ceil(MIN_PER_HALF / items.length));
  const half = Array.from({ length: reps }, () => items).flat();
  // Constant speed whatever the number of cards (~7s per card).
  const style = { animationDuration: `${half.length * 7}s` };
  return (
    <div className="overflow-hidden motion-reduce:overflow-x-auto motion-reduce:snap-x motion-reduce:pb-4" data-lenis-prevent-wheel>
      <div className={`marquee ${reverse ? "marquee-reverse" : ""} ${paused ? "marquee-paused" : ""}`} style={style}>
        {/* Padding, not a gap, between halves: -50% then lands exactly on the copy. */}
        <ul className="flex gap-5 pr-5 md:gap-6 md:pr-6">
          {half.map((t, i) => (
            <li key={i} aria-hidden={i >= items.length || undefined} className={`motion-reduce:snap-start ${i >= items.length ? "motion-reduce:hidden" : ""}`}>
              <Card t={t} />
            </li>
          ))}
        </ul>
        <ul aria-hidden className="flex gap-5 pr-5 motion-reduce:hidden md:gap-6 md:pr-6">
          {half.map((t, i) => (
            <li key={i}>
              <Card t={t} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Section 11. Layout follows how many quotes there are:
 * 0 hidden · 1–2 static centred cards · 3–5 one marquee row · 6+ two rows
 * moving in opposite directions. Marquees pause on hover, focus or the button.
 * `badge`: set for the dev-only fake quotes (lib/testimonials.ts); its text
 * comes from the sample file so it never reaches a production bundle.
 */
export function Testimonials({ items, badge }: TestimonialSet) {
  const [paused, setPaused] = useState(false);
  if (items.length === 0) return null;
  const layout = items.length <= 2 ? "static" : items.length <= 5 ? "one-row" : "two-rows";
  const half = Math.ceil(items.length / 2);

  return (
    <section aria-label="Testimonials" className="overflow-hidden bg-sand py-24 md:py-36">
      <div className="container-site flex flex-wrap items-end justify-between gap-8">
        <div>
          {badge && (
            <p className="mb-6 inline-block rounded-sm bg-champagne px-3 py-1 text-[11px] font-medium tracking-[0.2em] text-olive uppercase">{badge}</p>
          )}
          <SectionHeading number="07" tone="sand" eyebrow="Client stories" title={["In their", "own words."]} />
        </div>
        {layout !== "static" && (
          <FadeUp>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              className="inline-flex min-h-11 items-center gap-3 rounded-sm px-1 py-1 text-xs font-semibold tracking-[0.12em] text-clay uppercase transition-colors duration-500 hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-sand motion-reduce:hidden"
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
        )}
      </div>

      {layout === "static" ? (
        <ul className="container-site mt-14 flex flex-wrap justify-center gap-5 md:mt-20 md:gap-6">
          {items.map((t, i) => (
            <FadeUp key={i} as="li" delay={i * 0.08} className="w-full sm:w-[400px]">
              <Card t={t} className="w-full" />
            </FadeUp>
          ))}
        </ul>
      ) : (
        <div className="marquee-group mt-14 space-y-5 md:mt-20 md:space-y-6">
          {layout === "one-row" ? (
            <Row items={items} paused={paused} />
          ) : (
            <>
              <Row items={items.slice(0, half)} paused={paused} />
              <Row items={items.slice(half)} reverse paused={paused} />
            </>
          )}
        </div>
      )}
    </section>
  );
}
