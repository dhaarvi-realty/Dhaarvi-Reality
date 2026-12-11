"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { HeroImage } from "@/lib/category-hero";
import { ImageKindLabel } from "@/components/home/Photo";
import { usePrefersReducedMotion } from "@/components/motion";

const SLIDE_SECONDS = 7;
const SIZES = "(min-width: 1240px) 1200px, (min-width: 768px) calc(100vw - 80px), calc(100vw - 24px)";
const FRAME_H = "h-[50svh] md:h-[min(60svh,520px)] lg:h-[min(80svh,672px)]";
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Project spotlight of a category hero: each slide is a real project (its
 * cover, a caption with name, developer, area, one key fact and "View
 * project →"). Clickable progress lines under the frame, as on the Home
 * hero; paused on hover, on keyboard focus, when the tab is hidden or the
 * frame is off screen, or by the pause button. Reduced motion: no autoplay
 * and no timer; the first slide shows, dots switch, captions stay.
 *
 * Images: the first is the LCP (preloaded, high priority); the others mount
 * after the page's load event (or on a click), at low priority, and the
 * cycle waits for them. No zoom: every image is already drawn at up to
 * 1.25× its source pixels (lib/category-hero.ts).
 *
 * Layout: phones and tablets stack image, caption, progress lines, then
 * `children` (the headline block), all on olive. From lg the headline sits
 * over the photo's lower left (on the olive gradients) and the caption over
 * its lower right, on a solid olive panel (AA). All captions share one grid
 * cell, so the box is as tall as the tallest and nothing shifts between slides.
 */
export function HeroSlides({ images, children }: { images: HeroImage[]; children: ReactNode }) {
  const reduce = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const count = images.length;
  const [more, setMore] = useState(false);
  const [ready, setReady] = useState<boolean[]>(() => images.map((_, i) => i === 0));
  const [active, setActive] = useState(0);
  const [turn, setTurn] = useState(0);
  const [onScreen, setOnScreen] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    if (count < 2) return;
    const go = () => setMore(true);
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, [count]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting && document.visibilityState === "visible"));
    io.observe(el);
    const onVis = () => setOnScreen(document.visibilityState === "visible" && el.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const autoplay = count > 1 && !reduce;
  const paused = !onScreen || hovered || focused || userPaused || !ready[(active + 1) % count];

  const goTo = useCallback(
    (i: number) => {
      setMore(true);
      setActive(i);
      setTurn((t) => t + 1);
    },
    [],
  );
  const advance = () => goTo((active + 1) % count);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : count - 1)) % count;
    goTo(next);
    root.current?.querySelector<HTMLButtonElement>(`[data-line="${next}"]`)?.focus();
  };

  const caption = (img: HeroImage, i: number) => (
    <div
      key={img.src}
      aria-hidden={i !== active}
      className={`bg-olive py-5 [grid-area:1/1] md:py-6 lg:p-6 ${i === active ? "" : "invisible"}`}
    >
      <p className="text-[11px] font-medium tracking-[0.2em] text-champagne uppercase tabular-nums">
        {count > 1 ? `${pad(i + 1)} / ${pad(count)} · ` : ""}Project
      </p>
      <p className="mt-2 font-display text-2xl leading-tight text-linen md:text-[1.75rem]">{img.name}</p>
      <p className="mt-1.5 text-[11px] leading-relaxed tracking-[0.16em] text-sand uppercase">
        {[img.developer, img.area, img.fact].filter(Boolean).join(" · ")}
      </p>
      <Link
        href={img.href}
        tabIndex={i === active ? undefined : -1}
        data-track="category-spotlight-project"
        data-project={img.slug}
        className="group mt-2 inline-flex min-h-11 items-center gap-2 rounded-sm text-xs font-semibold tracking-[0.12em] text-champagne uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-4 focus-visible:ring-offset-olive"
      >
        View project
        <span aria-hidden className="transition-transform duration-500 ease-luxe group-hover:translate-x-0.5">
          →
        </span>
        <span className="sr-only">: {img.name}</span>
      </Link>
    </div>
  );

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects in this category"
      data-paused={paused || undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      className="hero-show flex flex-col lg:grid lg:grid-cols-1 lg:[grid-template-areas:'stack'_'prog']"
    >
      {/* Frame: the slides and the contrast gradients for the headline (md+). */}
      <div className={`relative -mx-3 overflow-hidden rounded-sm bg-olive-deep md:mx-0 lg:[grid-area:stack] ${FRAME_H}`}>
        {images.map((img, i) => {
          if (i > 0 && !more) return null;
          return (
            <div
              key={img.src}
              data-slide={i}
              className="absolute inset-0 transition-opacity duration-[1600ms] ease-std motion-reduce:duration-200"
              style={{ opacity: i === active ? 1 : 0 }}
              aria-hidden={i !== active}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes={SIZES}
                preload={i === 0}
                fetchPriority={i === 0 ? "high" : "low"}
                loading="eager"
                onLoad={() => setReady((r) => (r[i] ? r : r.map((v, j) => (j === i ? true : v))))}
                className="bg-olive object-cover"
                style={{ objectPosition: img.position ?? "center" }}
              />
              {img.imageKind && <ImageKindLabel kind={img.imageKind} className="absolute top-3 right-3 md:top-5 md:right-5" />}
            </div>
          );
        })}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-linear-to-t from-olive via-olive/90 via-40% to-transparent to-80% lg:block" />
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-olive via-olive/80 via-45% to-transparent to-75% lg:block" />
      </div>

      {/* Caption: under the image on phones and tablets, over its lower right on desktop. */}
      <div
        aria-live={autoplay && !paused ? "off" : "polite"}
        className="relative z-10 grid grid-cols-1 lg:m-8 lg:w-[340px] lg:self-end lg:justify-self-end lg:[grid-area:stack] lg:ring-1 lg:ring-champagne/30"
      >
        {images.map(caption)}
      </div>

      {/* Progress lines (dots with reduced motion). */}
      {count > 1 && (
        <div className="mt-4 flex items-center gap-4 pr-16 md:mt-5 md:pr-0 lg:[grid-area:prog]" onKeyDown={onKey}>
          <div role="group" aria-label="Choose a project" className="flex flex-1 gap-2 md:flex-none">
            {images.map((s, i) => (
              <button
                key={s.src}
                type="button"
                data-line={i}
                tabIndex={i === active ? 0 : -1}
                aria-label={`Show project ${i + 1} of ${count}: ${s.name}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => goTo(i)}
                className={`group flex h-11 items-center rounded-sm focus-visible:ring-2 focus-visible:ring-champagne focus-visible:outline-none ${
                  reduce ? "w-6 justify-center" : "flex-1 md:w-16 md:flex-none"
                }`}
              >
                {reduce ? (
                  <span className={`block size-2 rounded-full ${i === active ? "bg-champagne" : "bg-champagne/40 group-hover:bg-champagne/70"}`} />
                ) : (
                  <span className="relative block h-0.5 w-full overflow-hidden bg-champagne/30 group-hover:bg-champagne/60">
                    <span
                      key={i === active ? turn : undefined}
                      className={`hero-fill absolute inset-0 origin-left bg-champagne ${i === active ? "is-running" : i < active ? "scale-x-100" : "scale-x-0"}`}
                      style={i === active ? { animationDuration: `${SLIDE_SECONDS}s` } : undefined}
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
              className="grid size-11 shrink-0 place-items-center rounded-sm text-champagne ring-1 ring-champagne/50 transition-colors duration-500 ease-std hover:bg-champagne hover:text-olive focus-visible:ring-2 focus-visible:ring-champagne focus-visible:outline-none"
            >
              <svg aria-hidden width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                {userPaused ? <path d="M0 0l10 6-10 6z" /> : <path d="M0 0h3v12H0zM7 0h3v12H7z" />}
              </svg>
            </button>
          )}
        </div>
      )}

      {/* The headline block: below everything on phones, over the photo's lower left from md. */}
      <div className="relative z-10 mt-8 md:mt-10 lg:mt-0 lg:max-w-[56%] lg:self-end lg:p-14 lg:[grid-area:stack]">{children}</div>
    </div>
  );
}
