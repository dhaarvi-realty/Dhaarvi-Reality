"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ImageRef } from "@/lib/types";
import { DURATION, EASE_LUXE, startSmoothScroll, stopSmoothScroll } from "@/components/motion";
import { CloseIcon } from "@/components/ui/icons";
import { ImageKindLabel } from "@/components/home/Photo";

/**
 * Full-screen photo viewer on olive. Esc closes, arrow keys move, Tab is
 * trapped inside, focus returns to the opener on close, page scroll is locked.
 * Reduced motion: 0.2s fades only. A photo is never drawn above 1× its
 * pixels (`sources`, in source px): on a 2× screen a 1297px photo is at
 * most 648px wide, centred on the olive.
 */
export function Lightbox({
  images,
  sources,
  index,
  onIndex,
  onClose,
  title,
}: {
  images: ImageRef[];
  /** Source [width, height] per image; [0, 0] when unknown (then it just fits the screen). */
  sources: [number, number][];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
  title: string;
}) {
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = index !== null;
  const count = images.length;

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    stopSmoothScroll();
    closeButton.current?.focus();
    return () => {
      root.style.overflow = prev;
      startSmoothScroll();
      opener.current?.focus();
    };
  }, [open]);

  const go = (step: number) => {
    if (index === null) return;
    onIndex((index + step + count) % count);
  };

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowRight" && count > 1) {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft" && count > 1) {
      e.preventDefault();
      go(-1);
    } else if (e.key === "Tab") {
      const items = dialog.current?.querySelectorAll<HTMLElement>("button");
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  const fade = { duration: reduce ? DURATION.reduced : DURATION.page, ease: EASE_LUXE };
  const navButton =
    "grid h-12 w-12 place-items-center rounded-full text-champagne ring-1 ring-champagne/50 transition-colors duration-500 hover:bg-champagne hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne";

  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-label={`${title}: photo ${index + 1} of ${count}`}
          onKeyDown={onKeyDown}
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fade}
          className="fixed inset-0 z-[70] flex flex-col bg-olive text-linen"
        >
          <div className="container-site flex items-center justify-between gap-4 py-5">
            <p aria-live="polite" className="text-[11px] font-medium tracking-tagline text-champagne uppercase">
              {index + 1} / {count}
            </p>
            <button ref={closeButton} type="button" onClick={onClose} aria-label="Close photos" className={navButton}>
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex-1">
            <AnimatePresence initial={false}>
              <motion.div
                key={index}
                className="absolute inset-0 mx-4 flex items-center justify-center [container-type:size] md:mx-24"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
              >
                <LightboxPhoto image={images[index]} source={sources[index]} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="container-site flex items-center justify-between gap-4 py-5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
              {images[index].imageKind && <ImageKindLabel kind={images[index].imageKind} tone="dark" />}
              <p className="max-w-[60ch] text-sm text-sand">{images[index].alt}</p>
            </div>
            {count > 1 && (
              <div className="flex shrink-0 gap-3">
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={navButton}>
                  <svg aria-hidden viewBox="0 0 14 14" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M9 2 4 7l5 5" />
                  </svg>
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo" className={navButton}>
                  <svg aria-hidden viewBox="0 0 14 14" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="m5 2 5 5-5 5" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Fits the photo area like object-fit: contain, capped at 1× the source
 * pixels for this screen's density (the dialog only renders after a click,
 * so devicePixelRatio is safe to read). The width is set explicitly from the
 * area (container units): the optimizer never enlarges, so a 1297px source
 * arrives for a "1920w" candidate and an auto width would shrink it.
 */
function LightboxPhoto({ image, source }: { image: ImageRef; source: [number, number] | undefined }) {
  const [w, h] = source ?? [0, 0];
  if (!w || !h) return <Image src={image.src} alt={image.alt} fill sizes="100vw" className="bg-olive object-contain" />;
  const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const cssW = Math.floor(w / dpr);
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={w}
      height={h}
      sizes={`(max-width: ${cssW}px) 100vw, ${cssW}px`}
      style={{ width: `min(100cqw, ${cssW}px, ${(100 * w) / h}cqh)`, height: "auto" }}
    />
  );
}
