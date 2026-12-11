"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import "lenis/dist/lenis.css";

let lenis: Lenis | null = null;

/** Pause / resume smooth scroll (e.g. while the mobile menu is open). */
export function stopSmoothScroll() {
  lenis?.stop();
}
export function startSmoothScroll() {
  lenis?.start();
}

/**
 * Scroll to an element, `offset` px above it (the header): through Lenis when
 * it runs (desktop), else natively (instant with reduced motion).
 */
export function smoothScrollTo(el: HTMLElement, offset = 0) {
  if (lenis) {
    lenis.scrollTo(el, { offset: -offset });
    return;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: reduce ? "auto" : "smooth" });
}

/**
 * Lenis smooth scroll on desktop only: off for touch (pointer: coarse) and
 * for prefers-reduced-motion. Native scroll events still fire, so
 * useScrolled and Framer's whileInView keep working.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || touch) return;
    // Loaded only where it runs (desktop pointers), so phones never download it.
    let cancelled = false;
    void import("lenis").then(({ default: LenisCtor }) => {
      if (!cancelled) lenis = new LenisCtor({ lerp: 0.1, autoRaf: true, anchors: true });
    });
    return () => {
      cancelled = true;
      lenis?.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
