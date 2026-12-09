"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import { FadeUp, LineReveal, useHeroParallax } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import type { HeroSlide } from "@/lib/hero";
import { KIND_LABEL } from "./Photo";
import { Eyebrow } from "./SectionHeading";

const TAGLINE = "BUILDING TRUST • CREATING LANDMARKS";
/** Seconds each slide shows; the crossfade (1.0s) and Ken Burns zoom (5.5s) are in globals.css (.hero-show). */
const SLIDE_SECONDS = 4.5;
/**
 * Layout: on landscape desktops (lg+) the slides fill the right 70% of the
 * hero, so the buildings sit clear of the copy on the left. Elsewhere
 * (phones, tablets held upright) they fill a band across the top 62% of the
 * screen and the text sits below on solid olive, never on the picture.
 * A 16:9 cover in that band is drawn ~2.4× (phone) or ~1.5× (tablet) the
 * screen width. 140vw picks the 1080w file on a 1.75× phone (the LCP image
 * stays small), 1200w on 2× and 1920w on 3×: never above 2048w on a phone,
 * and the drawn scale stays at or below 1× per CSS pixel (0.86× worst case).
 * Desktop: the cover fills the full height, so it is drawn ~1.1× the screen
 * width: 100vw.
 */
const SIZES = "(max-width: 767px) 140vw, (orientation: portrait) 130vw, 100vw";

const pad = (n: number) => String(n).padStart(2, "0");

/** prefers-reduced-motion, hydration-safe: false on the server and during hydration, then the real value. */
const REDUCE = "(prefers-reduced-motion: reduce)";
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(REDUCE);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

/**
 * Section 2, the "Cinematic Showcase" hero: full-viewport olive hero whose background
 * cycles through project covers (crossfade + slow zoom), with a caption bar
 * naming each project and clickable progress lines. Carousel semantics follow
 * the WAI-ARIA APG: roledescription, labelled slides, a pause button,
 * autoplay paused on hover (caption bar), focus and when the tab is hidden.
 */
export function Hero({ slides, intro, stat }: { slides: HeroSlide[]; intro: string; stat: string[] }) {
  const { ref, imageY, textY, textOpacity } = useHeroParallax();
  const reduce = usePrefersReducedMotion();
  const count = slides.length;

  const [active, setActive] = useState(0);
  // goTo can run from an image's decode promise, after later renders: read the live index.
  const activeRef = useRef(0);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  const [prev, setPrev] = useState<number | null>(null);
  /** Turns taken so far: restarts the active progress line. */
  const [turn, setTurn] = useState(0);
  /** Slides whose image may load: the first, then each next one fetched ahead. */
  const [mounted, setMounted] = useState<ReadonlySet<number>>(() => new Set([0]));
  const mount = (...indexes: number[]) =>
    setMounted((m) => (indexes.every((i) => m.has(i)) ? m : new Set([...m, ...indexes])));
  /** Slides whose image has loaded and decoded: only these are ever shown. */
  const loaded = useRef<Set<number>>(new Set());
  const waiting = useRef<number | null>(null);

  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const autoplay = !reduce && count > 1;
  const paused = !autoplay || userPaused || hovered || focused || hidden;

  /** Show a slide now if its image is ready; otherwise fetch it and show it once decoded (never a blank fade). */
  const goTo = (index: number) => {
    const current = activeRef.current;
    const next = (index + count) % count;
    if (next === current) return;
    if (!loaded.current.has(next)) {
      waiting.current = next;
      mount(next);
      return;
    }
    waiting.current = null;
    activeRef.current = next;
    setPrev(current);
    setActive(next);
    mount((next + 1) % count); // fetch the one after while this one shows
    setTurn((t) => t + 1);
  };

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  /** The active progress segment finished: move on (goTo waits for the image if needed). */
  const advance = () => goTo(activeRef.current + 1);
  const onImageLoad = (i: number, img: HTMLImageElement) => {
    // Decoded before it can be shown, so the crossfade never reveals a blank frame.
    img
      .decode()
      .catch(() => {})
      .then(() => {
        loaded.current.add(i);
        // Slide 1 is the LCP image: the next slide is fetched only once it has loaded.
        if (i === 0 && count > 1) mount(1);
        if (waiting.current === i) goTo(i);
      });
  };

  const controls = useRef<HTMLDivElement>(null);
  const onControlsKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + count) % count;
    goTo(next);
    controls.current?.querySelector<HTMLButtonElement>(`[data-line="${next}"]`)?.focus();
  };

  const slide = slides[active];
  if (!slide) return null;

  return (
    <section
      ref={ref}
      data-hero
      aria-roledescription="carousel"
      aria-label="Projects we represent"
      data-paused={paused ? "" : undefined}
      // Keyboard focus pauses (WAI-ARIA carousel); a mouse click on a line or the
      // caption doesn't, so autoplay carries on after choosing a slide.
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      className="hero-show relative isolate flex min-h-[max(100svh,640px)] flex-col overflow-hidden bg-olive text-linen"
    >
      {/* Slides */}
      <div className="absolute inset-x-0 top-0 -z-20 h-[62svh] min-h-[22rem] overflow-hidden landscape:lg:bottom-0 landscape:lg:left-[30%] landscape:lg:h-auto">
        <motion.div className="absolute inset-0" style={{ y: imageY }}>
          {slides.map((s, i) => {
            if (!mounted.has(i) && i !== active) return null;
            // "start": the first slide on load is the LCP image, so it paints at once (no fade).
            const state = i === active ? (turn === 0 ? "start" : "on") : i === prev ? "prev" : "off";
            return (
              <div
                key={s.slug}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${s.name}`}
                aria-hidden={i !== active}
                data-state={state}
                className="hero-slide absolute inset-0"
              >
                <div className="hero-kb absolute inset-0">
                  <Image
                    src={s.image.src}
                    alt={s.image.alt}
                    fill
                    sizes={SIZES}
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : "low"}
                    loading={i === 0 ? undefined : "eager"}
                    onLoad={(e) => onImageLoad(i, e.currentTarget)}
                    style={{ "--fp": s.focus.portrait, "--fl": s.focus.landscape } as CSSProperties}
                    className="object-cover [object-position:var(--fp)] landscape:[object-position:var(--fl)]"
                  />
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Legibility. Desktops: the slides cover the right 70% and fade into solid
          olive from their left edge, under the copy. Phones and tablets: the
          band fades into solid olive from its bottom edge. Plus a shade behind the header. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[62svh] min-h-[22rem] bg-linear-to-t from-olive from-15% via-olive/70 via-40% to-olive/0 to-65% landscape:lg:bottom-0 landscape:lg:h-auto landscape:lg:bg-linear-to-r landscape:lg:from-olive landscape:lg:from-30% landscape:lg:via-olive/90 landscape:lg:via-50% landscape:lg:to-olive/0 landscape:lg:to-80%"
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-linear-to-b from-olive/75 to-olive/0" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-56 bg-linear-to-t from-olive/90 to-olive/0 landscape:lg:block" />

      {/* Champagne frame, inset 28px (12px on small screens) */}
      <div aria-hidden className="pointer-events-none absolute inset-3 z-20 border border-champagne/50 md:inset-7" />

      {/* Text */}
      <div className="container-site flex flex-1 flex-col pt-[max(54svh,19rem)] landscape:lg:justify-center landscape:lg:pt-36">
        <motion.div style={{ y: textY, opacity: textOpacity }} className="max-w-[44rem]">
          <FadeUp instant>
            <Eyebrow tone="olive">{TAGLINE}</Eyebrow>
          </FadeUp>
          <LineReveal
            instant
            as="h1"
            delay={0.1}
            className="mt-5 font-display text-[clamp(3.25rem,7vw,6.5rem)] leading-[0.98] font-normal text-linen md:mt-7"
            lines={["Find your place.", <em key="accent" className="text-champagne italic">Own your landmark.</em>]}
          />
          <FadeUp instant delay={0.45}>
            <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-sand md:mt-8 md:text-[17px]">{intro}</p>
          </FadeUp>
          <FadeUp instant delay={0.55} className="mt-7 flex flex-wrap gap-3 md:mt-10 md:gap-4">
            <ButtonLink href="/properties" variant="onDark" arrow>
              Explore properties
            </ButtonLink>
            <ButtonLink href="#enquiry" variant="outlineOnDark">
              Talk to us
            </ButtonLink>
          </FadeUp>
          <FadeUp instant delay={0.65}>
            {/* Lines break only between items, never inside one. */}
            <ul aria-label="At a glance" className="mt-6 flex flex-wrap gap-x-3 gap-y-2 text-[11px] font-medium tracking-[0.2em] text-champagne uppercase md:mt-8">
              {stat.map((item, i) => (
                <li key={item} className="flex items-center gap-3 whitespace-nowrap">
                  {i > 0 && <span aria-hidden className="text-champagne/60">·</span>}
                  {item}
                </li>
              ))}
            </ul>
          </FadeUp>
        </motion.div>
      </div>

      {/* Caption bar + progress lines. Bottom padding keeps it clear of the
          search panel, which overlaps the hero's last 64px (SearchBar -mt-16). */}
      <div className="container-site pt-8 pb-24 md:pt-10 md:pb-28">
        <div
          ref={controls}
          onKeyDown={onControlsKey}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="flex flex-col gap-4 border-t border-champagne/30 pt-4 md:flex-row md:items-end md:justify-between md:gap-8"
        >
          <div aria-live={paused ? "polite" : "off"} aria-atomic="true" className="min-w-0">
            <Link
              href={`/properties/${slide.slug}`}
              className="group flex min-w-0 items-baseline gap-4 rounded-sm focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-4 focus-visible:ring-offset-olive focus-visible:outline-none"
            >
              <span className="shrink-0 text-[11px] font-medium tracking-[0.2em] text-champagne tabular-nums">
                {pad(active + 1)} / {pad(count)}
              </span>
              <span className="min-w-0">
                <span className="block font-display text-xl leading-tight text-linen underline-offset-4 group-hover:underline md:text-2xl">
                  {slide.name}
                </span>
                <span className="mt-1 block text-[11px] leading-relaxed tracking-[0.16em] text-sand uppercase">
                  {slide.developer} · {slide.area}
                  {slide.image.imageKind && <span className="text-champagne"> · {KIND_LABEL[slide.image.imageKind]}</span>}
                </span>
              </span>
            </Link>
          </div>

          {count > 1 && (
            <div className="flex shrink-0 items-center gap-4">
              <div role="group" aria-label="Choose a slide" className="flex flex-1 gap-2 md:flex-none">
                {slides.map((s, i) => (
                  <button
                    key={s.slug}
                    type="button"
                    data-line={i}
                    tabIndex={i === active ? 0 : -1}
                    aria-label={`Show slide ${i + 1} of ${count}: ${s.name}`}
                    aria-current={i === active ? "true" : undefined}
                    onClick={() => goTo(i)}
                    className={`group flex h-8 items-center rounded-sm focus-visible:ring-2 focus-visible:ring-champagne focus-visible:outline-none ${
                      reduce ? "w-6 justify-center" : "flex-1 md:w-12 md:flex-none"
                    }`}
                  >
                    {reduce ? (
                      // Reduced motion: no timer, so plain dots.
                      <span className={`block size-2 rounded-full ${i === active ? "bg-champagne" : "bg-champagne/40 group-hover:bg-champagne/70"}`} />
                    ) : (
                    <span className="relative block h-0.5 w-full overflow-hidden bg-champagne/30 group-hover:bg-champagne/60">
                      <span
                        key={i === active ? turn : undefined}
                        className={`hero-fill absolute inset-0 origin-left bg-champagne ${
                          i === active ? (autoplay ? "is-running" : "scale-x-100") : i < active && autoplay ? "scale-x-100" : "scale-x-0"
                        }`}
                        style={i === active && autoplay ? { animationDuration: `${SLIDE_SECONDS}s` } : undefined}
                        onAnimationEnd={i === active ? advance : undefined}
                      />
                    </span>
                    )}
                  </button>
                ))}
              </div>
              {autoplay && (
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                  className="order-first grid size-8 shrink-0 place-items-center md:order-none rounded-sm text-champagne ring-1 ring-champagne/50 transition-colors duration-500 ease-std hover:bg-champagne hover:text-olive focus-visible:ring-2 focus-visible:ring-champagne focus-visible:outline-none"
                >
                  {userPaused ? (
                    <svg aria-hidden width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                      <path d="M0 0l10 6-10 6z" />
                    </svg>
                  ) : (
                    <svg aria-hidden width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                      <path d="M0 0h3v12H0zM7 0h3v12H7z" />
                    </svg>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
