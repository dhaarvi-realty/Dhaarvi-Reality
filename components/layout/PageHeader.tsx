import Image from "next/image";
import type { ReactNode } from "react";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";

/**
 * Olive page opener for inner pages (/about, /contact, /properties).
 * Same frame and watermark as the home hero; the header starts transparent
 * over it (these routes are in heroRoutes). Two-line H1, line two italic champagne.
 */
export function PageHeader({
  eyebrow,
  title,
  intro,
  children,
  className = "",
}: {
  eyebrow: string;
  title: [string, string];
  intro?: string;
  /** Extra content under the intro. */
  children?: ReactNode;
  /** Extra classes, e.g. more bottom padding when a panel overlaps the edge. */
  className?: string;
}) {
  return (
    <section className={`relative isolate overflow-hidden bg-olive pt-36 pb-20 text-linen md:pt-48 md:pb-28 ${className}`}>
      <div aria-hidden className="pointer-events-none absolute inset-3 z-20 border border-champagne/50 md:inset-7" />
      <div aria-hidden className="pointer-events-none absolute -right-[10%] -bottom-[30%] -z-10 w-[70vw] max-w-[640px] opacity-[0.06]">
        {/* Decorative, but the largest image in the header, so the browser picks it
            as LCP: load it eagerly (Next warns about a lazy LCP image). */}
        <Image
          src="/brand/emblem-light.png"
          alt=""
          width={566}
          height={426}
          sizes="(min-width: 915px) 640px, 70vw"
          loading="eager"
          className="h-auto w-full"
        />
      </div>
      <div className="container-site">
        <FadeUp instant>
          <Eyebrow tone="olive">{eyebrow}</Eyebrow>
        </FadeUp>
        <LineReveal
          instant
          as="h1"
          delay={0.1}
          className="mt-6 max-w-[16ch] font-display text-[clamp(2.75rem,6vw,5.5rem)] leading-[1] font-normal text-linen"
          lines={[title[0], <em key="accent" className="text-champagne italic">{title[1]}</em>]}
        />
        {intro && (
          <FadeUp instant delay={0.4}>
            <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-sand md:mt-8 md:text-[17px]">{intro}</p>
          </FadeUp>
        )}
        {children}
      </div>
    </section>
  );
}
