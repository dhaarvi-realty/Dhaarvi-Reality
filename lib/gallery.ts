import { imageSizes } from "@/content/image-sizes";
import type { ImageRef } from "@/lib/types";

/** Below this source width a photo can't fill the 2.2:1 mosaic lead on 2× screens. */
export const LOW_RES_WIDTH = 1600;

/**
 * True when every gallery photo is narrower than LOW_RES_WIDTH (Godrej
 * Epoque today). Such galleries use the compact 1 + 2 mosaic from 768px up:
 * a lower 2.4:1 band with a narrower lead tile, so no photo is drawn above
 * 1.25× its pixels on 1× or 2× screens. Unknown sizes count as large.
 */
export function isLowResGallery(images: ImageRef[]): boolean {
  return images.length >= 3 && images.every((img) => (imageSizes[img.src]?.[0] ?? Infinity) < LOW_RES_WIDTH);
}
