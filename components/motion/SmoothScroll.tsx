"use client";

import { useEffect } from "react";
import Lenis from "lenis";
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
 * Lenis smooth scroll on desktop only: off for touch (pointer: coarse) and
 * for prefers-reduced-motion. Native scroll events still fire, so
 * useScrolled and Framer's whileInView keep working.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || touch) return;
    lenis = new Lenis({ lerp: 0.1, autoRaf: true, anchors: true });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
