import { describe, expect, it } from "vitest";
import { properties } from "@/content/properties";
import { BREAKPOINTS, DENSITIES, galleryPlan, isLowResGallery, MAX_SCALE, scaleIn, type Breakpoint } from "@/lib/gallery";

const withImages = properties.filter((p) => (p.images ?? []).length > 0);
const bps = Object.keys(BREAKPOINTS) as Breakpoint[];

describe("isLowResGallery", () => {
  it("picks only galleries whose every photo is under 1600px wide (Godrej Epoque today)", () => {
    const low = properties.filter((p) => isLowResGallery(p.images ?? [])).map((p) => p.slug);
    expect(low).toEqual(["godrej-epoque"]);
  });

  it("ignores galleries with fewer than 3 photos and images of unknown size", () => {
    expect(isLowResGallery([])).toBe(false);
    const unknown = { src: "/projects/none/1.webp", alt: "" };
    expect(isLowResGallery([unknown, unknown, unknown])).toBe(false);
  });
});

describe("galleryPlan: per-image stretch rule (real content)", () => {
  it.each(withImages.map((p) => [p.slug, p.images!] as const))("%s: no hero photo above 1.25× at 390/768/1440, 1× and 2×", (_, images) => {
    const plan = galleryPlan(images);
    for (const bp of bps) {
      expect(plan.shown[bp][0]).toBe(0); // the lead is never dropped
      for (const i of plan.shown[bp]) {
        for (const d of DENSITIES) expect(scaleIn(images[i].src, plan.boxes[bp][i], d), `${bp} #${i} @${d}x`).toBeLessThanOrEqual(MAX_SCALE);
      }
    }
  });

  it("leaves the stretched photos out of the 768 strip only (lightbox keeps them)", () => {
    const dropped = Object.fromEntries(
      withImages.map((p) => {
        const plan = galleryPlan(p.images!);
        const missing = (bp: Breakpoint) => p.images!.map((_, i) => i).filter((i) => !plan.shown[bp].includes(i));
        return [p.slug, { phone: missing("phone"), tablet: plan.layouts.tablet.kind === "strip" ? missing("tablet") : "mosaic" }];
      }),
    );
    expect(dropped["godrej-brooklyn-avenue"]).toEqual({ phone: [], tablet: [1] }); // 1297px wide: 1.41× at 768@2×
    expect(dropped["vaishnaoi-southwoods"]).toEqual({ phone: [], tablet: [2] }); // 1920×800 panorama: 1.28×
    expect(dropped["vaishnaoi-garuda"]).toEqual({ phone: [], tablet: [4] }); // 1400px wide: 1.30×
    expect(dropped["the-prestige-city"]).toEqual({ phone: [], tablet: [] });
    expect(dropped["godrej-epoque"]).toEqual({ phone: [], tablet: "mosaic" });
  });

  it("keeps the desktop mosaics as they were (1 + 4 for five photos, compact 1 + 2 for Epoque)", () => {
    const shape = (slug: string) => {
      const plan = galleryPlan(properties.find((p) => p.slug === slug)!.images!);
      return [plan.compact, plan.layouts.desktop, plan.shown.desktop.length];
    };
    expect(shape("godrej-brooklyn-avenue")).toEqual([false, { kind: "mosaic", shape: 5 }, 5]);
    expect(shape("vaishnaoi-southwoods")).toEqual([false, { kind: "mosaic", shape: 3 }, 3]);
    expect(shape("godrej-epoque")).toEqual([true, { kind: "mosaic", shape: 3 }, 3]);
  });
});
