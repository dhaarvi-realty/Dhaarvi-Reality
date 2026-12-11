"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Thumb = { src: string; position?: string };

/**
 * /properties hero strip: up to 5 small project covers, above the fold.
 * Loaded eagerly (lazy loading left empty frames for seconds) but at low
 * fetch priority and small sizes, so they never compete with the heading
 * (the LCP). Each fades in once decoded; with reduced motion the fade is
 * 0.2s. Decorative: the same projects are listed, with names, just below.
 */
export function HeroThumbs({ thumbs }: { thumbs: Thumb[] }) {
  return (
    <div aria-hidden className="flex gap-2 md:gap-3">
      {thumbs.map((img) => (
        <Thumb key={img.src} img={img} />
      ))}
    </div>
  );
}

function Thumb({ img }: { img: Thumb }) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  // An image that finished before hydration never fires onLoad for React.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth) setLoaded(true);
  }, []);

  return (
    <div className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-sm bg-olive-deep ring-1 ring-champagne/30 sm:w-20 md:w-24">
      <Image
        ref={ref}
        src={img.src}
        alt=""
        fill
        sizes="(min-width: 768px) 96px, (min-width: 640px) 80px, 56px"
        loading="eager"
        fetchPriority="low"
        onLoad={() => setLoaded(true)}
        className={`object-cover transition-opacity duration-700 ease-luxe motion-reduce:duration-200 ${loaded ? "opacity-100" : "opacity-0"}`}
        style={{ objectPosition: img.position ?? "center" }}
      />
    </div>
  );
}
