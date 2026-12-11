import { describe, expect, it } from "vitest";
import { properties } from "@/content/properties";
import { sampleProperties } from "@/content/properties.sample";
import { imageSizes } from "@/content/image-sizes";
import { DENSITIES, MAX_SCALE, scaleIn } from "./gallery";
import { developerLine, fitsHero, HERO_FRAMES, heroFacts, heroImages, seeAllLabel } from "./category-hero";
import { categoryPageMetadata, CATEGORY_SEO } from "./seo";

const withSamples = [...properties, ...sampleProperties];
const srcs = (c: Parameters<typeof heroImages>[0], list = properties) => heroImages(c, list).map((i) => i.src);

describe("hero images", () => {
  it("Apartments: three apartment covers, featured first", () => {
    expect(srcs("apartment")).toEqual([
      "/projects/the-prestige-city/1.webp",
      "/projects/prestige-golden-grove/1.webp",
      "/projects/brigade-barcelona/1.webp",
    ]);
  });

  it("Villas: the Southwoods cover only (The Prestige City is an apartment project; its cover shows the towers)", () => {
    expect(srcs("villa")).toEqual(["/projects/vaishnaoi-southwoods/1.webp"]);
  });

  it("Plots and Commercial: no real photos → the illustrated hero", () => {
    expect(srcs("plot")).toEqual([]);
    expect(srcs("commercial")).toEqual([]);
    expect(srcs("plot", withSamples)).toEqual([]);
    expect(srcs("commercial", withSamples)).toEqual([]);
  });

  it.each(["apartment", "villa"] as const)("%s: no image is drawn above 1.25× in any frame, at 1× or 2×", (c) => {
    for (const img of heroImages(c))
      for (const [frame, box] of Object.entries(HERO_FRAMES))
        for (const d of DENSITIES) expect(scaleIn(img.src, box, d), `${img.src} ${frame} @${d}x`).toBeLessThanOrEqual(MAX_SCALE);
  });

  it("drops covers that would stretch (Sonthalia Ecorise 2000×1000, Southwoods 3 1920×800)", () => {
    expect(fitsHero("/projects/sonthalia-ecorise-by-sreenivasa/1.webp")).toBe(false);
    expect(fitsHero("/projects/vaishnaoi-southwoods/3.webp")).toBe(false);
    expect(imageSizes["/projects/vaishnaoi-southwoods/3.webp"]).toBeDefined();
  });

  it("every hero image is a labelled render with alt text", () => {
    for (const c of ["apartment", "villa"] as const)
      for (const img of heroImages(c)) {
        expect(img.imageKind).toBe("render");
        expect(img.alt.length).toBeGreaterThan(10);
      }
  });
});

describe("spotlight captions", () => {
  it("each slide is a real project: name, developer, area, one key fact, its page", () => {
    expect(heroImages("apartment").map(({ name, developer, area, fact, href }) => ({ name, developer, area, fact, href }))).toEqual([
      { name: "The Prestige City", developer: "Prestige Group", area: "Rajendra Nagar", fact: "2–4 BHK", href: "/properties/the-prestige-city" },
      { name: "Prestige Golden Grove", developer: "Prestige Group", area: "Kollur", fact: "2–4 BHK", href: "/properties/prestige-golden-grove" },
      { name: "Brigade Barcelona", developer: "Brigade Group", area: "Kokapet", fact: "3–4 BHK", href: "/properties/brigade-barcelona" },
    ]);
    expect(heroImages("villa")[0]).toMatchObject({ name: "Vaishnaoi Southwoods", developer: "Vaishnaoi Group", fact: "4–5 BHK", href: "/properties/vaishnaoi-southwoods" });
  });
});

describe("headline block, from the data only", () => {
  it("names the category's developers, most projects first", () => {
    expect(developerLine("apartment")).toBe("From Prestige Group, Godrej Properties, Brigade Group and 2 more.");
    expect(developerLine("villa")).toMatch(/^From (Prestige Group|Vaishnaoi Group) and (Prestige Group|Vaishnaoi Group)\.$/);
    expect(developerLine("plot")).toBeUndefined();
  });

  it("three facts: project count · BHK range · possession years", () => {
    expect(heroFacts("apartment")).toEqual(["9 projects", "2–4 BHK", "Possession 2028–2031"]);
    // BHK from projects whose main type is villas (The Prestige City's villa configurations aren't listed).
    expect(heroFacts("villa")).toEqual(["2 projects", "4–5 BHK", "Possession 2028"]);
    expect(heroFacts("plot")).toEqual([]);
  });

  it("'See all' counts the category", () => {
    expect(seeAllLabel("apartment")).toBe("See all 9 apartments");
    expect(seeAllLabel("villa")).toBe("See all 2 villas");
  });
});

describe("category SEO", () => {
  it("share image: the hero's first photo, else the branded card", () => {
    const og = (c: Parameters<typeof categoryPageMetadata>[0]) => (categoryPageMetadata(c).openGraph as { images: { url: string }[] }).images[0].url;
    expect(og("apartment")).toBe("/projects/the-prestige-city/1.webp");
    expect(og("plot")).toBe("/opengraph-image");
  });

  it("descriptions are computed from the data", () => {
    expect(CATEGORY_SEO.apartment.description).toBe(
      "9 apartment projects by 5 developers across 5 Hyderabad areas, prices on request. Our team guides you from shortlist to booking.",
    );
  });
});
