import { describe, expect, it } from "vitest";
import { properties, countByArea, countByDeveloper } from "@/content/properties";
import { areas, areaBySlug } from "@/content/areas";
import { areaCredits, projectCredits } from "@/content/credits";
import { imageSizes } from "@/content/image-sizes";
import { founder, whyDhaarvi } from "@/content/home";
import { filterOptions, filterProperties } from "./filters";
import { searchProperties, suggest } from "./search";
import { projectDescription, projectTitle } from "./seo";
import { residence } from "./schema";

const byslug = (s: string) => properties.find((p) => p.slug === s)!;
const CL = byslug("prestige-clairemont");
const RW = byslug("prestige-vaishnaoi-rainbow-waters");

describe("Prestige Clairemont: official facts only", () => {
  it("prestigeconstructions.com page and TS RERA certificate", () => {
    expect(CL.name).toBe("Prestige Clairemont");
    expect(CL).toMatchObject({ developer: "prestige-group", area: "kokapet", locality: "Neopolis", type: "Apartment", bhk: [3, 4], configuration: "3, 4 BHK" });
    expect(CL.areaSqft).toEqual({ min: 1989, max: 4060 });
    expect(CL.rera).toEqual([{ number: "P02400005677" }]);
    expect(CL.possession).toBe("2027");
  });
  it("left out: price, status (conflicting on the official page), map embed; not featured", () => {
    expect(CL.priceMin).toBeUndefined();
    expect(CL.status).toBeUndefined();
    expect(CL.location).toBeUndefined();
    expect(CL.featured).toBe(false);
  });
});

describe("Prestige Vaishnaoi Rainbow Waters: official facts only", () => {
  it("prestigeconstructions.com page", () => {
    expect(RW.name).toBe("Prestige Vaishnaoi Rainbow Waters");
    expect(RW).toMatchObject({ developer: "prestige-group", area: "gachibowli", locality: "Raidurgam", type: "Apartment", bhk: [4, 5], status: "Under construction" });
    expect(RW.areaSqft).toEqual({ min: 4955, max: 8001 });
    expect(RW.rera).toEqual([{ number: "P02400006240" }]);
    expect(RW.overview).toContain("Vaishnaoi Group");
  });
  it("left out: price, possession (not official yet), map embed; not featured", () => {
    expect(RW.priceMin).toBeUndefined();
    expect(RW.possession).toBeUndefined();
    expect(RW.location).toBeUndefined();
    expect(RW.featured).toBe(false);
  });
});

describe("images", () => {
  it.each([CL, RW])("$slug: 5 renders, cover >= 1600px, each credited to Prestige's official page", (p) => {
    expect(p.images).toHaveLength(5);
    for (const im of p.images!) {
      expect(im.imageKind).toBe("render");
      expect(imageSizes[im.src as keyof typeof imageSizes]?.[0]).toBeGreaterThanOrEqual(1600);
      const c = projectCredits.find((x) => x.file === im.src);
      expect(c?.sourcePage).toBe(`https://www.prestigeconstructions.com/residential-projects/hyderabad/${p.slug}`);
      expect(c?.sourceUrl).toMatch(/^https:\/\/dsc1bri60i31v\.cloudfront\.net\/projectgallery\//);
    }
  });
});

describe("Gachibowli area", () => {
  const g = areaBySlug("gachibowli")!;
  it("aliases, image and its CC BY-SA 4.0 credit (Commons: Raidurgam lake, camera GPS in Raidurg)", () => {
    expect(g.name).toBe("Gachibowli");
    for (const a of ["Raidurg", "Rai Durg", "Raidurgam", "Financial District", "Gachibowli"]) expect(g.aliases).toContain(a);
    const c = areaCredits.find((x) => x.file === g.image!.src)!;
    expect(c).toMatchObject({ owner: "CityOrdinary", basis: "CC BY-SA 4.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/" });
    expect(c.sourcePage).toBe("https://commons.wikimedia.org/wiki/File:Raidurgam_lake.jpg");
    expect(g.image!.alt).toMatch(/^Raidurgam lake/);
  });
  it("counts and filters", () => {
    expect(areas).toHaveLength(6);
    expect(countByArea("gachibowli")).toBe(1);
    expect(countByDeveloper("prestige-group")).toBe(5);
    expect(filterProperties(properties, { area: "gachibowli" }).map((p) => p.slug)).toEqual(["prestige-vaishnaoi-rainbow-waters"]);
    expect(filterOptions(properties).beds.map((o) => o.value)).toContain("5");
    expect(filterOptions(properties).possession.map((o) => o.value)).toContain("2027");
    expect(filterProperties(properties, { possession: "2027" }).map((p) => p.slug).sort()).toEqual(["prestige-clairemont", "the-prestige-city"]);
  });
});

describe("every 'areas' text comes from the data", () => {
  it("Why Dhaarvi says six; the founder story names all six, Gachibowli included", () => {
    expect(whyDhaarvi.reasons.find((r) => r.title === "Location insight")!.text).toBe("We focus on six Hyderabad areas, so we can talk you through each one.");
    const story = founder!.story.join(" ");
    for (const a of areas) expect(story).toContain(a.name.split(" – ")[0]);
    expect(story).toContain("Kukatpally and Gachibowli.");
  });
});

describe("search", () => {
  const top = (q: string) => searchProperties(q)[0]?.property.slug;
  it.each([
    ["rainbow", "prestige-vaishnaoi-rainbow-waters"],
    ["prestige rainbow waters", "prestige-vaishnaoi-rainbow-waters"],
    ["clairemont", "prestige-clairemont"],
    ["clairmont", "prestige-clairemont"],
    ["clear mount", "prestige-clairemont"],
  ])("%s → %s first", (q, slug) => expect(top(q)).toBe(slug));
  it("gachibowli and raidurg suggest the area", () => {
    for (const q of ["gachibowli", "raidurg", "financial district"]) expect(suggest(q).some((s) => s.kind === "area" && s.slug === "gachibowli"), q).toBe(true);
  });
});

describe("SEO and JSON-LD from lib/seo.ts and lib/schema.ts", () => {
  it("titles, descriptions and Residence", () => {
    expect(projectTitle(CL)).toMatch(/^Prestige Clairemont – .*3, 4 BHK.* in Kokapet \| Dhaarvi Realty$/);
    expect(projectDescription(CL)).toContain("Possession 2027");
    expect(projectDescription(CL)).toContain("P02400005677");
    expect(projectDescription(RW)).toContain("P02400006240");
    expect(projectDescription(RW)).not.toMatch(/Possession/);
    const ld = JSON.parse(JSON.stringify(residence(RW)));
    expect(JSON.stringify(ld)).toContain("Gachibowli, Hyderabad");
  });
});
