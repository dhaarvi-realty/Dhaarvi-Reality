import { describe, expect, it, vi } from "vitest";

// Made-up sizes, to exercise the cases today's photos don't reach.
vi.mock("@/content/image-sizes", () => ({
  imageSizes: {
    "/t/lead.webp": [2400, 1350],
    "/t/a.webp": [2400, 1350],
    "/t/b.webp": [2400, 1350],
    "/t/c.webp": [2400, 1350],
    "/t/tiny.webp": [400, 300],
    "/t/small-lead.webp": [1000, 560],
  },
}));

const { galleryPlan } = await import("@/lib/gallery");
const img = (name: string) => ({ src: `/t/${name}.webp`, alt: name });

describe("galleryPlan: per-image stretch rule (made-up sizes)", () => {
  it("drops a too-small photo from the strip and the mosaic, and the mosaic falls back to 1 + 2", () => {
    const plan = galleryPlan(["lead", "tiny", "a", "b", "c"].map(img));
    expect(plan.compact).toBe(false);
    expect(plan.shown.phone).toEqual([0, 2, 3, 4]);
    expect(plan.shown.tablet).toEqual([0, 2, 3, 4]);
    expect(plan.layouts.desktop).toEqual({ kind: "mosaic", shape: 3 });
    expect(plan.shown.desktop).toEqual([0, 2, 3]);
  });

  it("never drops the lead; a stretched lead switches to the narrower-lead mosaic", () => {
    const plan = galleryPlan(["small-lead", "a", "b"].map(img));
    expect(plan.compact).toBe(true);
    expect(plan.layouts.tablet).toEqual({ kind: "mosaic", shape: 3 });
    for (const bp of ["phone", "tablet", "desktop"] as const) expect(plan.shown[bp][0]).toBe(0);
  });

  it("falls back to the lead alone when no other photo fits a tile", () => {
    const plan = galleryPlan(["lead", "tiny", "tiny"].map(img));
    expect(plan.layouts.desktop).toEqual({ kind: "mosaic", shape: 1 });
    expect(plan.shown.desktop).toEqual([0]);
    expect(plan.shown.phone).toEqual([0]);
  });
});
