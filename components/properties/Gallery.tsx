"use client";

import { useState } from "react";
import type { ImageRef } from "@/lib/types";
import { Photo } from "@/components/home/Photo";
import { Lightbox } from "./Lightbox";

/**
 * Property gallery: a large lead photo plus up to two more on desktop (a row
 * of thumbnails on mobile). Every photo is a button that opens the lightbox.
 * The lead photo is the LCP image, so it paints straight away (no reveal).
 */
export function Gallery({ images, title }: { images: ImageRef[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  if (images.length === 0) return null;
  const [lead, ...rest] = images;
  const side = rest.slice(0, 2);
  const more = images.length - 1 - side.length;

  const tile =
    "group relative block w-full overflow-hidden rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-linen";

  return (
    <>
      <div className={`grid gap-3 md:gap-4 ${side.length ? "lg:grid-cols-3 lg:grid-rows-2" : ""}`}>
        <button
          type="button"
          onClick={() => setIndex(0)}
          aria-label={`Open photo 1 of ${images.length}: ${lead.alt}`}
          className={`${tile} aspect-[3/2] ${side.length ? "lg:col-span-2 lg:row-span-2 lg:aspect-auto" : ""}`}
        >
          <Photo image={lead} sizes="(min-width: 1024px) 66vw, 100vw" preload zoom />
        </button>
        {side.length > 0 && (
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:contents">
            {side.map((img, i) => (
              <button
                key={img.src + i}
                type="button"
                onClick={() => setIndex(i + 1)}
                aria-label={`Open photo ${i + 2} of ${images.length}: ${img.alt}`}
                className={`${tile} aspect-[4/3]`}
              >
                <Photo image={img} sizes="(min-width: 1024px) 33vw, 50vw" zoom />
                {i === side.length - 1 && more > 0 && (
                  <span className="absolute inset-0 grid place-items-center bg-olive/55 text-xs font-semibold tracking-[0.18em] text-linen uppercase">
                    +{more} more
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
      {images.some((img) => img.imageKind === "representational") && (
        <p className="mt-3 text-xs text-taupe md:text-sm">Some images are representational, as published by the developer.</p>
      )}
      <Lightbox images={images} index={index} onIndex={setIndex} onClose={() => setIndex(null)} title={title} />
    </>
  );
}
