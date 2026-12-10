import { imageSizes } from "@/content/image-sizes";
import type { ImageRef } from "@/lib/types";

/** Below this source width a photo can't fill the 2.2:1 mosaic lead on 2× screens. */
export const LOW_RES_WIDTH = 1600;

/** A hero photo may be drawn at most this many device pixels per source pixel. */
export const MAX_SCALE = 1.25;

/** Pixel densities checked: an image must stay within MAX_SCALE on both. */
export const DENSITIES = [1, 2] as const;

/**
 * True when every gallery photo is narrower than LOW_RES_WIDTH (Godrej
 * Epoque today). Such galleries use the compact 1 + 2 mosaic from 768px up:
 * a lower 2.4:1 band with a narrower lead tile. Unknown sizes count as large.
 */
export function isLowResGallery(images: ImageRef[]): boolean {
  return images.length >= 3 && images.every((img) => (imageSizes[img.src]?.[0] ?? Infinity) < LOW_RES_WIDTH);
}

/**
 * The three hero layouts, each checked at one representative width:
 * phones (390) a swipeable strip; tablets (768) the strip, or the compact
 * mosaic; desktop (1440) the mosaic. `content` is the container's inner width.
 */
export const BREAKPOINTS = {
  phone: { viewport: 390, content: 342 },
  tablet: { viewport: 768, content: 688 },
  desktop: { viewport: 1440, content: 1112 },
} as const;
export type Breakpoint = keyof typeof BREAKPOINTS;

const GAP = 12;
export type Shape = 1 | 3 | 5;
export type Layout = { kind: "strip" } | { kind: "mosaic"; shape: Shape };
type Box = readonly [number, number];

/** Strip slides are full-bleed 3:2. */
const stripBox = (bp: Breakpoint): Box => [BREAKPOINTS[bp].viewport, (BREAKPOINTS[bp].viewport * 2) / 3];

/**
 * Tile boxes (CSS px) of a mosaic `shape` at a breakpoint. Standard: a 2.2:1
 * band, lead 2 of 4 columns (1 + 4) or 2 of 3 (1 + 2). Compact: a 2.4:1
 * band, lead 1.4fr beside a 1fr column of two.
 */
function mosaicBoxes(bp: Breakpoint, shape: Shape, compact: boolean): { lead: Box; small: Box } {
  const W = BREAKPOINTS[bp].content;
  const H = W / (compact ? 2.4 : 2.2);
  if (shape === 1) return { lead: [W, H], small: [0, 0] };
  const rowH = (H - GAP) / 2;
  if (compact) return { lead: [((W - GAP) * 1.4) / 2.4, H], small: [(W - GAP) / 2.4, rowH] };
  const cols = shape === 5 ? 4 : 3;
  const colW = (W - GAP * (cols - 1)) / cols;
  return { lead: [2 * colW + GAP, H], small: [colW, rowH] };
}

/** Device pixels drawn per source pixel for an object-fit: cover photo in `box`. */
export function scaleIn(src: string, box: Box, density: number): number {
  const size = imageSizes[src];
  if (!size) return 0;
  const [w, h] = size;
  return (Math.max(box[0], box[1] * (w / h)) * density) / w;
}

const fits = (src: string, box: Box) => DENSITIES.every((d) => scaleIn(src, box, d) <= MAX_SCALE);

export type GalleryPlan = {
  /** Narrower-lead 2.4:1 mosaic from 768px up (tablets lose the strip). */
  compact: boolean;
  layouts: Record<Breakpoint, Layout>;
  /** Indices shown in the hero at each breakpoint, lead (0) first. The rest are lightbox-only there. */
  shown: Record<Breakpoint, number[]>;
  /** Tile box per shown index (CSS px), for the scale checks. */
  boxes: Record<Breakpoint, Record<number, Box>>;
};

function planMosaic(images: ImageRef[], bp: Breakpoint, compact: boolean) {
  const shapes: Shape[] = compact ? [3, 1] : [5, 3, 1];
  for (const shape of shapes) {
    if (shape > images.length) continue;
    const { lead, small } = mosaicBoxes(bp, shape, compact);
    const others = images.map((img, i) => ({ img, i })).slice(1).filter(({ img }) => fits(img.src, small)).slice(0, shape - 1);
    if (others.length < shape - 1) continue;
    const boxes: Record<number, Box> = { 0: lead };
    for (const { i } of others) boxes[i] = small;
    return { layout: { kind: "mosaic", shape } as Layout, shown: [0, ...others.map((o) => o.i)], boxes };
  }
  return { layout: { kind: "mosaic", shape: 1 } as Layout, shown: [0], boxes: { 0: mosaicBoxes(bp, 1, compact).lead } };
}

function planStrip(images: ImageRef[], bp: Breakpoint) {
  const box = stripBox(bp);
  const shown = images.map((_, i) => i).filter((i) => i === 0 || fits(images[i].src, box));
  return { layout: { kind: "strip" } as Layout, shown, boxes: Object.fromEntries(shown.map((i) => [i, box])) };
}

/**
 * Per-image stretch rule for the property hero. At each breakpoint, a photo
 * that would be drawn above MAX_SCALE (on 1× or 2× screens) in its strip
 * slide or mosaic tile is left out of the hero there; it stays in the
 * "View all photos" lightbox, which never draws it above 1×. The lead photo
 * is never dropped: if it would be stretched in the standard layout, the
 * gallery uses the compact (narrower-lead) mosaic instead.
 */
export function galleryPlan(images: ImageRef[]): GalleryPlan {
  const build = (compact: boolean) => {
    const parts = {
      phone: planStrip(images, "phone"),
      tablet: compact ? planMosaic(images, "tablet", true) : planStrip(images, "tablet"),
      desktop: planMosaic(images, "desktop", compact),
    };
    return {
      compact,
      layouts: { phone: parts.phone.layout, tablet: parts.tablet.layout, desktop: parts.desktop.layout },
      shown: { phone: parts.phone.shown, tablet: parts.tablet.shown, desktop: parts.desktop.shown },
      boxes: { phone: parts.phone.boxes, tablet: parts.tablet.boxes, desktop: parts.desktop.boxes },
    };
  };
  const standard = build(false);
  const leadStretched = (["tablet", "desktop"] as const).some((bp) => !fits(images[0]?.src ?? "", standard.boxes[bp][0] ?? [0, 0]));
  return isLowResGallery(images) || (images.length > 0 && leadStretched) ? build(true) : standard;
}

/** Source [width, height] of each image (0 × 0 when unknown), for the lightbox's 1× cap. */
export const sourceSizes = (images: ImageRef[]): [number, number][] =>
  images.map((img) => {
    const s = imageSizes[img.src];
    return s ? [s[0], s[1]] : [0, 0];
  });
