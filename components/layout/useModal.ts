"use client";

import { useEffect, type RefObject } from "react";
import { startSmoothScroll, stopSmoothScroll } from "@/components/motion";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Full-screen dialog behaviour: locks page scroll (and Lenis), moves focus
 * into the panel, keeps Tab inside it, closes on Escape, and gives focus back
 * to whatever had it before when it closes.
 */
export function useModal(open: boolean, panel: RefObject<HTMLElement | null>, onClose: () => void, initialFocus?: string) {
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const node = panel.current;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    stopSmoothScroll();

    const first = (initialFocus && node?.querySelector<HTMLElement>(initialFocus)) || node?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !node) return;
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      startSmoothScroll();
      // Back to the opener, unless focus already moved somewhere on purpose.
      if (before && document.contains(before) && (document.activeElement === document.body || node?.contains(document.activeElement))) before.focus();
    };
  }, [open, panel, onClose, initialFocus]);
}
