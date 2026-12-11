import Image from "next/image";
import type { ReactNode } from "react";
import type { ImageKind, ImageRef } from "@/lib/types";

/**
 * Fills its (positioned, sized) parent. A sand fill sits behind the photo
 * (`bg-sand` on the img), so a slow image never shows white; pass `bg-olive`
 * in `className` on olive surfaces. `zoom` adds the slow card hover zoom;
 * the parent link needs the `group` class. A developer render
 * (`image.imageKind`) gets a small "Artist's impression" or
 * "Representational image" label; `labelClass`
 * places it (default bottom-right) clear of whatever overlaps the photo.
 */
export function Photo({
  image,
  sizes,
  className = "",
  zoom = false,
  preload = false,
  position,
  labelClass = "right-3 bottom-3",
  label = true,
}: {
  image: ImageRef;
  sizes: string;
  className?: string;
  zoom?: boolean;
  preload?: boolean;
  position?: string;
  labelClass?: string;
  /** False when the parent shows the image kind itself (listing cards). */
  label?: boolean;
}) {
  return (
    <>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={preload}
        fetchPriority={preload ? "high" : undefined}
        data-sample={image.sample ? "true" : undefined}
        style={{ objectPosition: position ?? image.position ?? "center" }}
        className={`bg-sand object-cover ${
          zoom
            ? "transition-transform duration-[1400ms] ease-luxe group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            : ""
        } ${className}`}
      />
      {label && image.imageKind && <ImageKindLabel kind={image.imageKind} className={`absolute ${labelClass}`} />}
    </>
  );
}

/**
 * Subtle but readable. "photo": linen on olive/80, above 4.5:1 over any
 * image. "dark": for olive surfaces (the lightbox), a champagne hairline.
 */
export const KIND_LABEL: Record<ImageKind, ReactNode> = {
  render: <>Artist&rsquo;s impression</>,
  representational: "Representational image",
};

export function ImageKindLabel({
  kind,
  className = "",
  tone = "photo",
}: {
  kind: ImageKind;
  className?: string;
  tone?: "photo" | "dark";
}) {
  const surface = tone === "dark" ? "bg-olive-deep ring-1 ring-champagne/40" : "bg-olive/80";
  return (
    <span
      className={`pointer-events-none rounded-sm px-2 py-1 text-[10px] leading-none font-medium tracking-[0.16em] whitespace-nowrap text-linen uppercase md:text-[11px] ${surface} ${className}`}
    >
      {KIND_LABEL[kind]}
    </span>
  );
}
