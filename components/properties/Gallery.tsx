"use client";

import { useRef, useState } from "react";
import type { ImageRef } from "@/lib/types";
import type { Breakpoint, GalleryPlan, Layout, Shape } from "@/lib/gallery";
import { Photo } from "@/components/home/Photo";
import { Lightbox } from "./Lightbox";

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
 * Compact (narrower-lead) mosaic, from 768px up: a 2.4:1 band, lead column
 * 1.4fr beside a 1fr column of two. A 3:2 lead then draws at ~0.63W (697px
 * at 1440, 432px at 768), small tiles at ~0.46W. Phones keep the strip.
 */
const COMPACT_SIZES = {
  lead: "(min-width: 1240px) 700px, (min-width: 768px) 58vw, 120vw",
  small: "(min-width: 1240px) 520px, (min-width: 768px) 42vw, 120vw",
  full: "(min-width: 1240px) 1112px, (min-width: 768px) 100vw, 120vw",
};

/** Breakpoint classes, written out in full so Tailwind sees them. */
const HIDE: Record<Breakpoint, string> = { phone: "max-md:hidden", tablet: "md:max-lg:hidden", desktop: "lg:hidden" };
const COUNT: Record<"phone" | "tablet", string> = { phone: "md:hidden", tablet: "hidden md:max-lg:block" };

const STANDARD = {
  bleed: "-mx-6 md:-mx-10 lg:mx-0",
  track: "lg:grid lg:aspect-[2.2/1] lg:gap-3 lg:overflow-visible",
  tile: "lg:aspect-auto",
  corner: "lg:rounded-sm",
  smallLabel: "lg:hidden",
  grid: { desktop: { 5: "lg:grid-cols-4 lg:grid-rows-2", 3: "lg:grid-cols-3 lg:grid-rows-2", 1: "lg:grid-cols-1" } },
  lead: { desktop: "lg:col-span-2 lg:row-span-2" },
};
const COMPACT = {
  bleed: "-mx-6 md:mx-0",
  track: "md:grid md:aspect-[2.4/1] md:gap-3 md:overflow-visible",
  tile: "md:aspect-auto",
  corner: "md:rounded-sm",
  smallLabel: "md:hidden",
  grid: {
    tablet: { 5: "", 3: "md:max-lg:grid-cols-[1.4fr_1fr] md:max-lg:grid-rows-2", 1: "md:max-lg:grid-cols-1" },
    desktop: { 5: "", 3: "lg:grid-cols-[1.4fr_1fr] lg:grid-rows-2", 1: "lg:grid-cols-1" },
  },
  lead: { tablet: "md:max-lg:row-span-2", desktop: "lg:row-span-2" },
};

const shapeOf = (layout: Layout): Shape | 0 => (layout.kind === "mosaic" ? layout.shape : 0);

/**
 * Property hero gallery, laid out by `plan` (lib/gallery.ts). Desktop: a
 * CSS-grid mosaic about 2.2:1 (1 large + up to 4 small). Phones and tablets:
 * a full-width swipeable strip (CSS scroll-snap) with a "1 / 5" count.
 * Compact plans use the narrower-lead 2.4:1 mosaic from 768px up. A photo
 * the plan leaves out at a breakpoint (it would be stretched above 1.25×) is
 * hidden there and stays in the lightbox. One set of elements serves every
 * layout, so the lead photo (the LCP image) is requested once. Every photo is
 * a button that opens the lightbox; "View all photos" opens it at the first.
 */
export function Gallery({
  images,
  title,
  plan,
  sources,
}: {
  images: ImageRef[];
  title: string;
  plan: GalleryPlan;
  sources: [number, number][];
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const n = images.length;
  if (n === 0) return null;
  const { compact, layouts, shown } = plan;
  const L = compact ? COMPACT : STANDARD;
  const sizes = compact ? COMPACT_SIZES : SIZES;
  const desktopShape = shapeOf(layouts.desktop);
  const tabletShape = shapeOf(layouts.tablet);
  const grid = compact
    ? `${tabletShape ? COMPACT.grid.tablet[tabletShape] : ""} ${desktopShape ? COMPACT.grid.desktop[desktopShape] : ""}`
    : desktopShape
      ? STANDARD.grid.desktop[desktopShape]
      : "";
  const leadPlace = compact
    ? `${tabletShape > 1 ? COMPACT.lead.tablet : ""} ${desktopShape > 1 ? COMPACT.lead.desktop : ""}`
    : desktopShape > 1
      ? STANDARD.lead.desktop
      : "";
  const strips = (["phone", "tablet"] as const).filter((bp) => layouts[bp].kind === "strip" && shown[bp].length > 1);
  // One kind for every photo: one caption under the mosaic, and on desktop the
  // label only on the lead tile (small tiles are too small to keep it off the
  // building). Mixed kinds: every tile keeps its own label.
  const kinds = new Set(images.map((img) => img.imageKind ?? "photo"));
  const uniform = kinds.size === 1 ? [...kinds][0] : null;

  const onScroll = () => {
    const el = track.current;
    if (!el || el.clientWidth === 0) return;
    setCurrent(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <>
      <div className={`relative ${L.bleed}`}>
        <ul
          ref={track}
          onScroll={onScroll}
          aria-label={`Photos of ${title}`}
          className={`flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${L.track} ${grid}`}
        >
          {images.map((img, i) => {
            const lead = i === 0;
            const place = lead
              ? leadPlace
              : (Object.keys(HIDE) as Breakpoint[]).filter((bp) => !shown[bp].includes(i)).map((bp) => HIDE[bp]).join(" ");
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
                    sizes={lead ? (desktopShape > 1 ? sizes.lead : sizes.full) : sizes.small}
                    preload={lead}
                    zoom
                    labelClass={`left-3 bottom-3 ${!lead && uniform ? L.smallLabel : ""}`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
        {strips.map((bp) => (
          <p
            key={bp}
            aria-hidden
            className={`pointer-events-none absolute right-3 bottom-3 rounded-sm bg-olive/80 px-2 py-1 text-[11px] leading-none font-medium tracking-[0.16em] text-linen tabular-nums ${COUNT[bp]}`}
          >
            {Math.min(current, shown[bp].length - 1) + 1} / {shown[bp].length}
          </p>
        ))}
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
      <Lightbox images={images} sources={sources} index={index} onIndex={setIndex} onClose={() => setIndex(null)} title={title} />
    </>
  );
}
