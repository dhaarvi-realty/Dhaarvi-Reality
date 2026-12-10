import { describe, expect, it } from "vitest";
import { properties } from "@/content/properties";
import { isLowResGallery } from "@/lib/gallery";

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
