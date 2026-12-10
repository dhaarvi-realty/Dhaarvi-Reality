"use client";

import { useRef, useState } from "react";
import type { ImageRef } from "@/lib/types";
import { Photo } from "@/components/home/Photo";
import { Lightbox } from "./Lightbox";

/**
 * How many photos the desktop mosaic shows: 1 large + 4 small (5 or more
 * photos), 1 large + 2 small (3–4), or 1 full width (1–2).
 */
const mosaicCount = (n: number) => (n >= 5 ? 5 : n >= 3 ? 3 : 1);

const GRID: Record<number, string> = {
  5: "lg:grid-cols-4 lg:grid-rows-2",
  3: "lg:grid-cols-3 lg:grid-rows-2",
  1: "lg:grid-cols-1",
};

/**
 * `sizes` for each tile, from the drawn (object-fit: cover) width of a 16:9
 * source. Desktop: the mosaic is W × W/2.2 (W = content width, 1112px max),
 * so the lead draws at ~0.81W and a small tile at ~0.40W. Phones and
 * tablets: full-bleed 3:2 slides draw at ~1.19 × the viewport width.
 */
const SIZES = {
  lead: "(min-width: 1240px) 900px, (min-width: 1024px) 81vw, 120vw",
  small: "(min-width: 1240px) 450px, (min-width: 1024px) 40vw, 120vw",
  full: "(min-width: 1240px) 1112px, (min-width: 1024px) 100vw, 120vw",
};

/**
 * Compact 1 + 2 mosaic for low-resolution galleries (lib/gallery.ts), from
 * 768px up: a 2.4:1 band, lead column 1.4fr beside a 1fr column of two. A
 * 3:2 lead then draws at ~0.63W (697px at 1440, 432px at 768) instead of
 * ~0.68W, and small tiles at ~0.46W. Phones keep the swipeable strip.
 */
const COMPACT_SIZES = {
  lead: "(min-width: 1240px) 700px, (min-width: 768px) 58vw, 120vw",
  small: "(min-width: 1240px) 520px, (min-width: 768px) 42vw, 120vw",
};

/** Breakpoint classes for each layout, written out in full so Tailwind sees them. */
const LAYOUT = {
  standard: {
    bleed: "-mx-6 md:-mx-10 lg:mx-0",
    track: "lg:grid lg:aspect-[2.2/1] lg:gap-3 lg:overflow-visible",
    tile: "lg:aspect-auto",
    lead: "lg:col-span-2 lg:row-span-2",
    hide: "lg:hidden",
    corner: "lg:rounded-sm",
  },
  compact: {
    bleed: "-mx-6 md:mx-0",
    track: "md:grid md:aspect-[2.4/1] md:grid-cols-[1.4fr_1fr] md:grid-rows-2 md:gap-3 md:overflow-visible",
    tile: "md:aspect-auto",
    lead: "md:row-span-2",
    hide: "md:hidden",
    corner: "md:rounded-sm",
  },
} as const;

/**
 * Property hero gallery. Desktop: a CSS-grid mosaic about 2.2:1 (1 large +
 * up to 4 small). Phones and tablets: a full-width swipeable strip (CSS
 * scroll-snap) with a "1 / 5" count. One set of elements serves both, so the
 * lead photo (the LCP image) is requested once. Every photo is a button that
 * opens the lightbox; "View all photos" opens it at the first photo.
 * `compact`: the low-resolution 1 + 2 mosaic from 768px up (COMPACT_SIZES).
 */
export function Gallery({ images, title, compact = false }: { images: ImageRef[]; title: string; compact?: boolean }) {
  const [index, setIndex] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const n = images.length;
  if (n === 0) return null;
  const shown = compact ? 3 : mosaicCount(n);
  const L = LAYOUT[compact ? "compact" : "standard"];
  const sizes = compact ? COMPACT_SIZES : SIZES;
  // One kind for every photo: one caption under the mosaic, and on desktop the
  // label only on the lead tile (small tiles are too small to keep it off the
  // building). Mixed kinds: every tile keeps its own label.
  const kinds = new Set(images.map((img) => img.imageKind ?? "photo"));
  const uniform = kinds.size === 1 ? [...kinds][0] : null;

  const onScroll = () => {
    const el = track.current;
    if (!el || el.clientWidth === 0) return;
    setCurrent(Math.min(n - 1, Math.round(el.scrollLeft / el.clientWidth)));
  };

  return (
    <>
      <div className={`relative ${L.bleed}`}>
        <ul
          ref={track}
          onScroll={onScroll}
          aria-label={`Photos of ${title}`}
          className={`flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${L.track} ${compact ? "" : GRID[shown]}`}
        >
          {images.map((img, i) => {
            const lead = i === 0;
            const place = lead ? (shown > 1 ? L.lead : "") : i < shown ? "" : L.hide;
            return (
              <li key={img.src + i} className={`relative aspect-[3/2] w-full shrink-0 snap-center ${L.tile} ${place}`}>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Open photo ${i + 1} of ${n}: ${img.alt}`}
                  className={`group absolute inset-0 block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-inset ${L.corner}`}
                >
                  <Photo
                    image={img}
                    sizes={lead ? (shown > 1 ? sizes.lead : SIZES.full) : sizes.small}
                    preload={lead}
                    zoom
                    labelClass={`left-3 bottom-3 ${!lead && uniform ? L.hide : ""}`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
        {n > 1 && (
          <p aria-hidden className={`pointer-events-none absolute right-3 bottom-3 rounded-sm bg-olive/80 px-2 py-1 text-[11px] leading-none font-medium tracking-[0.16em] text-linen tabular-nums ${L.hide}`}>
            {current + 1} / {n}
          </p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="text-xs text-taupe md:text-sm">
          {uniform === "render"
            ? "All images are artist's impressions, as published by the developer."
            : uniform === "representational"
              ? "All images are representational, as published by the developer."
              : images.some((img) => img.imageKind === "representational")
                ? "Some images are representational, as published by the developer."
                : ""}
        </p>
        <button
          type="button"
          onClick={() => setIndex(0)}
          className="inline-flex min-h-11 items-center gap-2 rounded-sm text-xs font-semibold tracking-[0.18em] text-clay uppercase transition-colors duration-500 ease-std hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
        >
          View all photos ({n})
        </button>
      </div>
      <Lightbox images={images} index={index} onIndex={setIndex} onClose={() => setIndex(null)} title={title} />
    </>
  );
}
