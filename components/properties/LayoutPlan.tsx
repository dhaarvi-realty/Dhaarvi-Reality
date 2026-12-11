"use client";

import { useState } from "react";
import Image from "next/image";
import type { ImageRef } from "@/lib/types";
import { Lightbox } from "./Lightbox";

/**
 * A plot layout's plan (the developer's own file): shown whole on white,
 * opens in the lightbox (never drawn above 1× there). `source` is the
 * file's [width, height] (lib/gallery sourceSizes), [0, 0] when unknown.
 */
export function LayoutPlan({ plan, title, source }: { plan: ImageRef; title: string; source: [number, number] }) {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => setIndex(0)}
        aria-label={`Open the layout plan: ${plan.alt}`}
        className="group relative block aspect-[4/3] w-full overflow-hidden rounded-sm bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-linen"
      >
        <Image src={plan.src} alt={plan.alt} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-contain p-4 md:p-6" />
        <span className="absolute right-3 bottom-3 rounded-sm bg-olive/80 px-2 py-1 text-[10px] leading-none font-medium tracking-[0.16em] text-linen uppercase transition-colors duration-500 group-hover:bg-olive md:text-[11px]">
          View full plan
        </span>
      </button>
      <Lightbox
        images={[plan]}
        sources={[source]}
        index={index}
        onIndex={setIndex}
        onClose={() => setIndex(null)}
        title={`${title}: layout plan`}
      />
    </>
  );
}
