import Image from "next/image";
import type { ImageRef } from "@/lib/types";

/**
 * Fills its (positioned, sized) parent. `zoom` adds the slow card hover zoom;
 * the parent link needs the `group` class.
 */
export function Photo({
  image,
  sizes,
  className = "",
  zoom = false,
  preload = false,
  position = "center",
}: {
  image: ImageRef;
  sizes: string;
  className?: string;
  zoom?: boolean;
  preload?: boolean;
  position?: string;
}) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      data-sample={image.sample ? "true" : undefined}
      style={{ objectPosition: position }}
      className={`object-cover ${
        zoom
          ? "transition-transform duration-[1400ms] ease-luxe group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          : ""
      } ${className}`}
    />
  );
}
