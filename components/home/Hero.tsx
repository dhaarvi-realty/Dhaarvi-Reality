"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { FadeUp, LineReveal, useHeroParallax } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import { hero } from "@/content/home";
import { Photo } from "./Photo";
import { Eyebrow } from "./SectionHeading";
import { INTRO_DELAY } from "./IntroLoader";

const TAGLINE = "BUILDING TRUST • CREATING LANDMARKS";

/** Section 2: olive hero with a 28px champagne frame, emblem watermark and parallax photo. */
export function Hero() {
  const { ref, imageY, imageScale, textY, textOpacity } = useHeroParallax();
  // Not rendered into markup, so reading the DOM here can't cause a hydration mismatch.
  const [delay] = useState(() =>
    typeof document !== "undefined" && document.documentElement.hasAttribute("data-intro") ? INTRO_DELAY : 0,
  );

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-olive text-linen">
      {/* Champagne frame, inset 28px (12px on small screens so it clears the text) */}
      <div aria-hidden className="pointer-events-none absolute inset-3 z-20 border border-champagne/50 md:inset-7" />

      {/* Emblem watermark */}
      <div aria-hidden className="pointer-events-none absolute -bottom-[12%] -left-[8%] -z-10 w-[85vw] max-w-[880px] opacity-[0.06]">
        <Image src="/brand/emblem-light.png" alt="" width={566} height={426} className="h-auto w-full" />
      </div>

      <div className="container-site grid items-center gap-9 pt-28 pb-24 md:gap-12 md:pt-40 md:pb-28 lg:min-h-[100svh] lg:grid-cols-12 lg:gap-10 lg:pt-44 lg:pb-48">
        <motion.div style={{ y: textY, opacity: textOpacity }} className="lg:col-span-7">
          <FadeUp delay={delay}>
            <Eyebrow tone="olive">{TAGLINE}</Eyebrow>
          </FadeUp>
          <LineReveal
            as="h1"
            delay={delay + 0.1}
            className="mt-5 font-display md:mt-7 text-[clamp(3.25rem,7vw,6.5rem)] leading-[0.98] font-normal text-linen"
            lines={["Find your place.", <em key="accent" className="text-champagne italic">Own your landmark.</em>]}
          />
          <FadeUp delay={delay + 0.45}>
            <p className="mt-5 max-w-[44ch] md:mt-8 text-base leading-relaxed text-sand md:text-[17px]">{hero.intro}</p>
          </FadeUp>
          <FadeUp delay={delay + 0.55} className="mt-7 flex flex-wrap gap-3 md:mt-10 md:gap-4">
            <ButtonLink href="/properties" variant="onDark" arrow>
              Explore properties
            </ButtonLink>
            <ButtonLink href="#enquiry" variant="outlineOnDark">
              Talk to us
            </ButtonLink>
          </FadeUp>
        </motion.div>

        {/* Photo: 4:3 on mobile keeps the search bar near the fold; tall 4:5 on desktop. */}
        {/* Not faded in: this is the LCP image, so it must paint straight away. */}
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm lg:aspect-[4/5]">
            <motion.div className="absolute inset-0" style={{ y: imageY, scale: imageScale }}>
              <Photo
                image={hero.image}
                sizes="(min-width: 1240px) 440px, (min-width: 1024px) 36vw, 100vw"
                preload
                position="50% 75%"
              />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div
        aria-hidden
        className="absolute bottom-24 left-12 hidden items-center gap-4 text-[10px] tracking-tagline text-champagne uppercase lg:flex"
        style={{ writingMode: "vertical-rl" }}
      >
        Scroll
        <span className="h-16 w-px bg-champagne/50" />
      </div>
    </section>
  );
}
