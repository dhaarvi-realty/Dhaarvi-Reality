/**
 * Emblem watermarks (emblem-light.png 566 px, emblem-gold.png 565 px wide).
 *
 * There is no larger master and the emblem is never redrawn, so the drawn size
 * is capped instead: every watermark wrapper uses
 * `max-w-[min(<design width>,var(--emblem-max))]`, and globals.css lowers
 * --emblem-max as screen density rises, so the file is never stretched more
 * than 2x. Watermarks are decorative and faint (6–7%), so 2x keeps them close
 * to their designed size on 2x and 3x screens; logos are never stretched.
 *
 * The optimizer never upscales: any candidate of 566 px or more is the full
 * file. Declaring 566px makes every screen pick such a candidate.
 */
export const EMBLEM_SIZES = "566px";

/** Source width and the most a watermark may stretch it. */
export const EMBLEM_SOURCE_WIDTH = 565;
export const EMBLEM_MAX_STRETCH = 2;
