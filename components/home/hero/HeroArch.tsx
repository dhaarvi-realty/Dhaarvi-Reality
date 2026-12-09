"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { FadeUp, LineReveal } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import type { HeroSlide } from "@/lib/hero";
import { KIND_LABEL } from "../Photo";
import { Eyebrow } from "../SectionHeading";

const TAGLINE = "BUILDING TRUST • CREATING LANDMARKS";

type HeroArea = { slug: string; name: string; count: number; lead: HeroSlide };

/**
 * The arch crops the cover (object-fit: cover), so the drawn width is the
 * arch's height × the image's aspect. Desktop: 440px wide, 3:4. Below lg:
 * 5:6, 78vw wide on phones (max 352px), up to 352px on tablets. On phones the
 * declared size is the drawn width ÷ 1.7 (as in HeroShowcase): a 1.75× phone
 * fetches 750w for a ~690px-wide drawing (0.91× per CSS pixel, not
 * upscaled), which keeps the LCP image small.
 */
const sizesFor = (aspect: number) => {
  const a = Math.max(aspect, 3 / 4);
  return `(min-width: 1024px) ${Math.round(440 * (4 / 3) * a)}px, (min-width: 452px) ${Math.round(352 * (6 / 5) * a)}px, ${Math.round(
    (78 * (6 / 5) * Math.max(aspect, 5 / 6)) / 1.7,
  )}vw`;
};

/**
 * Variant B, "Editorial Arch": linen hero with the copy on the left and a tall
 * arch-masked project image on the right (above the copy on phones). Hovering
 * or focusing an area crossfades the arch to that area's lead project.
 */
export function HeroArch({ areas, intro, stat }: { areas: HeroArea[]; intro: string; stat: string }) {
  const [active, setActive] = useState(0);
  /** Other areas' images load after the page has, so hovering never waits. */
  const [warm, setWarm] = useState(false);

  useEffect(() => {
    let idle = 0;
    const start = () => {
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
      idle = ric(() => setWarm(true)) as number;
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      (window.cancelIdleCallback ?? window.clearTimeout)(idle);
    };
  }, []);

  const current = areas[active];
  if (!current) return null;
  const { lead } = current;

  return (
    <section data-hero data-hero-variant="b" data-hero-linen className="relative isolate overflow-hidden bg-linen text-espresso">
      {/* Emblem watermark */}
      <div aria-hidden className="pointer-events-none absolute -right-[10%] -bottom-[10%] -z-10 w-[70vw] max-w-[760px] opacity-[0.05]">
        <Image src="/brand/emblem-gold.png" alt="" width={566} height={426} sizes="(min-width: 1086px) 760px, 70vw" loading="eager" fetchPriority="low" className="h-auto w-full" />
      </div>

      <div className="container-site grid gap-10 pt-24 pb-28 md:pt-32 md:pb-32 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-36 lg:pb-36">
        {/* Arch */}
        <figure className="min-w-0 lg:order-2 lg:col-span-5 lg:col-start-8">
          <div className="relative mx-auto aspect-[5/6] w-[78%] max-w-[22rem] md:w-full overflow-hidden rounded-t-full rounded-b-sm bg-sand lg:aspect-[3/4] lg:max-w-[440px]">
            {areas.map((a, i) => {
              if (i !== active && !warm) return null;
              const s = a.lead;
              return (
                <div
                  key={a.slug}
                  aria-hidden={i !== active}
                  className={`absolute inset-0 transition-opacity duration-[900ms] ease-luxe motion-reduce:duration-200 ${
                    i === active ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <Image
                    src={s.image.src}
                    alt={i === active ? s.image.alt : ""}
                    fill
                    sizes={sizesFor(s.aspect)}
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : "low"}
                    loading={i === 0 ? undefined : "eager"}
                    style={{ "--fp": s.focus.portrait } as CSSProperties}
                    className="object-cover [object-position:var(--fp)]"
                  />
                </div>
              );
            })}
            {/* Thin champagne frame inset inside the arch */}
            <div aria-hidden className="pointer-events-none absolute inset-3 rounded-t-full rounded-b-[1px] border border-champagne/80 md:inset-4" />
          </div>
          <figcaption id="hero-arch-caption" aria-live="polite" className="mx-auto mt-4 max-w-[22rem] text-center text-[11px] lg:text-left leading-relaxed tracking-[0.16em] text-taupe uppercase lg:max-w-[440px]">
            <Link
              href={`/properties/${lead.slug}`}
              className="rounded-sm text-olive underline decoration-olive/40 underline-offset-4 hover:decoration-olive focus-visible:ring-2 focus-visible:ring-clay focus-visible:outline-none"
            >
              {lead.name}
            </Link>{" "}
            · {current.name}
            {lead.image.imageKind && <> · {KIND_LABEL[lead.image.imageKind]}</>}
          </figcaption>
          <div role="group" aria-label="Preview an area" className="-mx-6 mt-4 flex gap-2 overflow-x-auto px-6 py-1 md:-mx-10 md:px-10 lg:hidden">
            {areas.map((a, i) => (
              <button
                key={a.slug}
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`shrink-0 rounded-sm px-3 py-2 text-[11px] font-medium tracking-[0.14em] whitespace-nowrap uppercase transition-colors duration-500 ease-std focus-visible:ring-2 focus-visible:ring-clay focus-visible:outline-none ${
                  i === active ? "bg-olive text-linen" : "bg-sand text-olive ring-1 ring-olive/15"
                }`}
              >
                {a.name} · {a.count}
              </button>
            ))}
          </div>
        </figure>

        {/* Copy */}
        <div className="min-w-0 lg:order-1 lg:col-span-7">
          <FadeUp instant>
            <Eyebrow>{TAGLINE}</Eyebrow>
          </FadeUp>
          <LineReveal
            instant
            as="h1"
            delay={0.1}
            className="mt-5 font-display text-[clamp(3.25rem,7vw,6.5rem)] leading-[0.98] font-normal text-olive md:mt-7"
            lines={["Find your place.", <em key="accent" className="text-clay italic">Own your landmark.</em>]}
          />
          <FadeUp instant delay={0.45}>
            <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-espresso md:mt-8 md:text-[17px]">{intro}</p>
          </FadeUp>
          <FadeUp instant delay={0.55} className="mt-7 flex flex-wrap gap-3 md:mt-10 md:gap-4">
            <ButtonLink href="/properties" arrow>
              Explore properties
            </ButtonLink>
            <ButtonLink href="#enquiry" variant="outline">
              Talk to us
            </ButtonLink>
          </FadeUp>
          <FadeUp instant delay={0.65}>
            <p className="mt-6 text-[11px] font-medium tracking-[0.2em] text-taupe uppercase md:mt-8">{stat}</p>
          </FadeUp>

          {/* Areas, desktop: hover / focus previews the arch, click opens the area.
              Phones and tablets get chips under the arch instead (tap previews). */}
          <FadeUp instant delay={0.75}>
            <ul className="mt-6 hidden max-w-[34rem] border-t border-olive/15 lg:block">
              {areas.map((a, i) => (
                <li key={a.slug} className="border-b border-olive/15">
                  <Link
                    href={`/properties?area=${a.slug}`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    aria-describedby={i === active ? "hero-arch-caption" : undefined}
                    className="group flex items-baseline justify-between gap-6 py-3 focus-visible:ring-2 focus-visible:ring-clay focus-visible:outline-none"
                  >
                    <span
                      className={`font-display text-xl leading-tight transition-colors duration-500 ease-std ${
                        i === active ? "text-clay italic" : "text-olive group-hover:text-clay"
                      }`}
                    >
                      {a.name}
                    </span>
                    <span className="shrink-0 text-[11px] tracking-[0.16em] text-taupe uppercase tabular-nums">
                      {a.count} {a.count === 1 ? "project" : "projects"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
