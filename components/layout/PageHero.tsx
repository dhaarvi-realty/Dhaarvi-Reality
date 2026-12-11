import Image from "next/image";
import { EMBLEM_SIZES } from "@/lib/emblem";
import type { ReactNode } from "react";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";

/**
 * The inner-page hero family, matching the home hero: breadcrumbs, eyebrow,
 * two-line Cormorant headline whose second line is the italic accent.
 *
 * - `tone="olive"` (/properties, /contact): champagne inset frame and the
 *   faint emblem watermark; the header is transparent over it (heroRoutes).
 * - `tone="linen"` (/about, legal pages): no frame; the header is solid.
 * - `size="sm"`: the small typographic header (legal pages).
 * - `aside`: under the title on phones, a right-hand column bottom-aligned
 *   with it on desktop (the /contact intro and actions).
 */
export function PageHero({
  tone = "olive",
  size = "lg",
  crumbs,
  eyebrow,
  title,
  intro,
  aside,
  children,
  className = "",
}: {
  tone?: "olive" | "linen";
  /** lg: page openers; md: compact bands (/properties, /contact); sm: legal pages. */
  size?: "lg" | "md" | "sm";
  crumbs: Crumb[];
  eyebrow: string;
  title: [string, string];
  intro?: ReactNode;
  aside?: ReactNode;
  /** Extra content under the intro (left column). */
  children?: ReactNode;
  /** Height and padding, e.g. room for a panel that overlaps the bottom edge. */
  className?: string;
}) {
  const olive = tone === "olive";
  const heading = {
    lg: "text-[clamp(2.75rem,6vw,5.5rem)] leading-[1]",
    md: "text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02]",
    sm: "text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.05]",
  }[size];
  // Olive heroes sit under the transparent header (~112px tall on desktop).
  const pad = olive ? (size === "lg" ? "pt-28 pb-16 md:pt-36 md:pb-24" : "pt-28 pb-16 md:pt-32 md:pb-24") : size === "lg" ? "pt-10 pb-14 md:pt-14 md:pb-20" : "pt-10 pb-12 md:pt-14 md:pb-16";

  return (
    <section className={`relative isolate overflow-hidden ${olive ? "bg-olive text-linen" : "bg-linen"} ${pad} ${className}`}>
      {olive && (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-3 z-20 border border-champagne/50 md:inset-7" />
          <div aria-hidden className="pointer-events-none absolute -right-[10%] -bottom-[30%] -z-10 w-[70vw] max-w-[min(640px,var(--emblem-max))] opacity-[0.06]">
            {/* Decorative, but often the largest image in the hero, so the
                browser may pick it as LCP: load it eagerly. */}
            <Image src="/brand/emblem-light.png" alt="" width={566} height={426} sizes={EMBLEM_SIZES} loading="eager" className="h-auto w-full" />
          </div>
        </>
      )}
      <div className="container-site">
        <Breadcrumbs items={crumbs} tone={tone} />
        <div className={aside ? "grid gap-6 md:gap-8 lg:grid-cols-12 lg:items-end lg:gap-10" : ""}>
          <div className={aside ? "lg:col-span-6" : ""}>
            <FadeUp instant className="mt-8">
              <Eyebrow tone={olive ? "olive" : "linen"}>{eyebrow}</Eyebrow>
            </FadeUp>
            <LineReveal
              instant
              as="h1"
              delay={0.1}
              className={`mt-6 max-w-[18ch] font-display font-normal ${heading} ${olive ? "text-linen" : "text-olive"}`}
              lines={[title[0], <em key="accent" className={`italic ${olive ? "text-champagne" : "text-clay"}`}>{title[1]}</em>]}
            />
            {intro && (
              <FadeUp instant delay={0.4}>
                <div className={`mt-6 max-w-[52ch] text-base leading-relaxed md:mt-8 md:text-[17px] ${olive ? "text-sand" : "text-espresso"}`}>{intro}</div>
              </FadeUp>
            )}
            {children}
          </div>
          {aside && <div className="lg:col-span-5 lg:col-start-8">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
