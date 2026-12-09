import type { ReactNode } from "react";
import { FadeUp, LineReveal } from "@/components/motion";

export type Tone = "linen" | "sand" | "olive";

/**
 * Oversized section number: visible but quiet on every surface. Decorative,
 * so it's drawn with CSS content (not a text node) and stays out of contrast
 * checks and the accessibility tree.
 */
const numberTone: Record<Tone, string> = {
  linen: "text-sand",
  sand: "text-linen",
  olive: "text-olive-deep",
};

export function Eyebrow({ children, tone = "linen" }: { children: ReactNode; tone?: Tone }) {
  return (
    <p
      className={`flex items-center gap-3 text-[11px] font-medium uppercase tracking-tagline ${
        tone === "olive" ? "text-champagne" : "text-tagline-light"
      }`}
    >
      <span aria-hidden className="h-px w-8 shrink-0 bg-current" />
      {children}
    </p>
  );
}

/**
 * Section opener: oversized number behind, eyebrow with rule, two-line serif
 * heading whose second line is the italic accent (clay on light, champagne on olive).
 */
export function SectionHeading({
  number,
  eyebrow,
  title,
  tone = "linen",
  size = "h2",
  className = "",
}: {
  /** Homepage section number. Leave out on other pages. */
  number?: string;
  eyebrow: string;
  title: [string, string];
  tone?: Tone;
  size?: "h2" | "display";
  className?: string;
}) {
  const onDark = tone === "olive";
  const sizeClass =
    size === "display"
      ? "text-[clamp(3.25rem,7vw,6.5rem)] leading-[0.98]"
      : "text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.05]";

  return (
    <div className={`relative ${number ? "pt-[clamp(4.25rem,9vw,7.5rem)]" : ""} ${className}`}>
      {number && (
        <span
          aria-hidden
          data-number={number}
          className={`pointer-events-none absolute top-0 -left-1 font-display text-[clamp(6.5rem,13vw,11rem)] leading-[0.8] font-normal select-none ${numberTone[tone]} before:content-[attr(data-number)]`}
        />
      )}
      <div className="relative">
        <FadeUp>
          <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
        </FadeUp>
        <LineReveal
          className={`mt-6 font-display font-normal ${sizeClass} ${onDark ? "text-linen" : "text-olive"}`}
          lines={[
            title[0],
            <em key="accent" className={`italic ${onDark ? "text-champagne" : "text-clay"}`}>
              {title[1]}
            </em>,
          ]}
        />
      </div>
    </div>
  );
}
