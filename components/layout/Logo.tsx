import Image from "next/image";

// Final brand files (CLAUDE.md): never recolour, crop or redraw.
// Intrinsic sizes from public/brand/*.png.
export const LOGO = {
  gold: { src: "/brand/logo-gold.png", width: 1248, height: 751 },
  light: { src: "/brand/logo-light.png", width: 1248, height: 752 },
} as const;

/** Thin gold lettering: compress lightly (allowed in next.config images.qualities). */
export const LOGO_QUALITY = 90;

/** Widest aspect ratio of the two files, so widths below are never short. */
const ASPECT = Math.max(LOGO.gold.width / LOGO.gold.height, LOGO.light.width / LOGO.light.height);

/**
 * Where the logo appears. Height in CSS px from `minWidth` up (mobile first);
 * `className` must draw exactly these heights (w-auto keeps the ratio).
 */
export const LOGO_PLACEMENTS = {
  header: { className: "h-11 w-auto lg:h-14", heights: [[0, 44], [1024, 56]] },
  menu: { className: "h-11 w-auto", heights: [[0, 44]] },
  footer: { className: "h-24 w-auto", heights: [[0, 96]] },
  launching: { className: "h-20 w-auto md:h-28", heights: [[0, 80], [768, 112]] },
} as const satisfies Record<string, { className: string; heights: readonly (readonly [number, number])[] }>;

export type LogoPlacement = keyof typeof LOGO_PLACEMENTS;

/**
 * `sizes` for a placement, so the file the browser picks is at least twice the
 * drawn width (W) on 1x, 1.25x, 1.5x and 2x screens (crisp thin lettering) and
 * never smaller than the drawn width on 3x screens.
 *
 * Browsers fetch the smallest candidate >= sizes x DPR, so each density step
 * declares 2W / DPR: a 1x laptop still gets a 2W file, and 1.25x / 1.5x screens
 * don't jump to a needlessly big one. From 2x the screen itself supplies the
 * 2x (W x 2), and a 3x phone gets >= 3W. Resolution conditions come first: a
 * browser that ignores them falls through to the larger 2W entry (sharper,
 * never blurrier). lib/logo.test.ts simulates the choice for every placement.
 */
const DENSITY_STEPS = [2, 1.5, 1.25] as const;

export function logoSizes(placement: LogoPlacement): string {
  const steps = [...LOGO_PLACEMENTS[placement].heights].reverse();
  return steps
    .flatMap(([minWidth, height]) => {
      const w = Math.ceil(height * ASPECT);
      const and = minWidth ? ` and (min-width: ${minWidth}px)` : "";
      return [
        ...DENSITY_STEPS.map((dpr) => `(min-resolution: ${dpr}dppx)${and} ${Math.ceil((2 * w) / dpr)}px`),
        minWidth ? `(min-width: ${minWidth}px) ${2 * w}px` : `${2 * w}px`,
      ];
    })
    .join(", ");
}

/** logo-gold on light backgrounds, logo-light on olive. */
export function Logo({
  tone,
  placement,
  eager = false,
}: {
  tone: "gold" | "light";
  placement: LogoPlacement;
  eager?: boolean;
}) {
  const { src, width, height } = LOGO[tone];
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt="Dhaarvi Realty"
      className={LOGO_PLACEMENTS[placement].className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? undefined : "low"}
      quality={LOGO_QUALITY}
      sizes={logoSizes(placement)}
    />
  );
}
