import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOGO, LOGO_PLACEMENTS, LOGO_QUALITY, logoSizes, type LogoPlacement } from "@/components/layout/Logo";
import { EMBLEM_MAX_STRETCH, EMBLEM_SOURCE_WIDTH } from "./emblem";
import nextConfig from "../next.config";

// next/image defaults (Next 16): the candidate widths in every srcset.
const WIDTHS = [32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const ASPECT = LOGO.light.width / LOGO.light.height;

/** Evaluate a sizes attribute the way a browser does, for one screen. */
function slot(sizes: string, viewport: number, dpr: number): number {
  for (const entry of sizes.split(",").map((s) => s.trim())) {
    const m = entry.match(/^(.*?)\s*(\d+)px$/)!;
    const cond = m[1];
    const ok = (cond.match(/\(([^)]+)\)/g) ?? []).every((c) => {
      const [, feature, value] = c.match(/\((min-width|min-resolution):\s*([\d.]+)/)!;
      return feature === "min-width" ? viewport >= +value : dpr >= +value;
    });
    if (ok) return +m[2];
  }
  throw new Error(`no match in ${sizes}`);
}

/** The file the browser fetches (smallest candidate >= slot x DPR); the optimizer never upscales. */
const filePx = (sizes: string, viewport: number, dpr: number) =>
  Math.min(WIDTHS.find((w) => w >= slot(sizes, viewport, dpr) * dpr) ?? 3840, LOGO.light.width);

/** Drawn width from the placement's heights. */
function drawn(placement: LogoPlacement, viewport: number): number {
  const steps = LOGO_PLACEMENTS[placement].heights.filter(([min]) => viewport >= min);
  return steps[steps.length - 1][1] * ASPECT;
}

describe("Logo files are sharp on every screen", () => {
  const placements = Object.keys(LOGO_PLACEMENTS) as LogoPlacement[];
  const cases = placements.flatMap((p) => [360, 390, 768, 1024, 1280, 1440, 1536].flatMap((vw) => [1, 1.25, 1.5, 2, 3].map((dpr) => [p, vw, dpr] as const)));

  it.each(cases)("%s at %ipx, DPR %d", (placement, vw, dpr) => {
    const file = filePx(logoSizes(placement), vw, dpr);
    const w = drawn(placement, vw);
    if (dpr <= 2) expect(file).toBeGreaterThanOrEqual(2 * w); // >= 2x the drawn width
    expect((w * dpr) / file).toBeLessThanOrEqual(1); // never stretched
  });

  it("classes draw the declared heights", () => {
    const px = (cls: string) => Number(cls.split("-")[1]) * 4;
    for (const { className, heights } of Object.values(LOGO_PLACEMENTS)) {
      const base = className.split(" ").find((c) => /^h-\d+$/.test(c))!;
      expect(px(base)).toBe(heights[0][1]);
      for (const [min, h] of heights.slice(1)) {
        const prefix = ({ 768: "md", 1024: "lg" } as Record<number, string>)[min];
        expect(className.split(" ")).toContain(`${prefix}:h-${h / 4}`);
      }
    }
  });

  it("quality 90 is allowed by next.config (else it falls back to 75)", () => {
    expect(nextConfig.images?.qualities).toContain(LOGO_QUALITY);
  });
});

describe("Emblem watermark caps (globals.css --emblem-max)", () => {
  const css = readFileSync("app/globals.css", "utf8");
  const base = Number(css.match(/:root \{\s*--emblem-max: (\d+)px;/)![1]);
  const steps: [number, number][] = [[1, base], ...[...css.matchAll(/min-resolution: ([\d.]+)dppx\) \{\s*:root \{ --emblem-max: (\d+)px; \}/g)].map((m) => [+m[1], +m[2]] as [number, number])];

  it("has steps up to 3.5x", () => expect(steps.map((s) => s[0])).toEqual([1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5]));

  // Worst case of each step is just below the next one (and 4x for the last).
  it.each(steps.map(([min, cap], i) => [min, cap, steps[i + 1]?.[0] ?? 4] as const))("from %dx: %ipx stays <= 1.25x up to %dx", (_, cap, upTo) => {
    expect((cap * upTo) / EMBLEM_SOURCE_WIDTH).toBeLessThanOrEqual(EMBLEM_MAX_STRETCH);
  });

  it("1x screens: up to 1.25x", () => {
    const at1 = Number(css.match(/max-resolution: 1dppx\) \{\s*:root \{ --emblem-max: (\d+)px; \}/)![1]);
    expect(at1 / EMBLEM_SOURCE_WIDTH).toBeLessThanOrEqual(EMBLEM_MAX_STRETCH);
  });

  it("exactly 1x or less on 2x screens", () => {
    expect((steps.find(([d]) => d === 2)![1] * 2) / EMBLEM_SOURCE_WIDTH).toBeLessThanOrEqual(1.0);
  });
});
