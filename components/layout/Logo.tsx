import Image from "next/image";

// Final brand files (CLAUDE.md): never recolour, crop or redraw.
// Intrinsic sizes from public/brand/*.png.
export const LOGO = {
  gold: { src: "/brand/logo-gold.png", width: 1248, height: 751 },
  light: { src: "/brand/logo-light.png", width: 1248, height: 752 },
} as const;

/** logo-gold on light backgrounds, logo-light on olive. */
export function Logo({
  tone,
  className = "h-11 w-auto",
  eager = false,
}: {
  tone: "gold" | "light";
  className?: string;
  eager?: boolean;
}) {
  const { src, width, height } = LOGO[tone];
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt="Dhaarvi Realty"
      className={className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? undefined : "low"}
      // Shown 44–56px tall (73–93px wide): 96px covers 2x screens.
      sizes="96px"
    />
  );
}
