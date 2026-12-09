import { describe, expect, it } from "vitest";
import { properties } from "@/content/properties";
import { filterOptions, filterProperties } from "./filters";

const slugs = (f: Parameters<typeof filterProperties>[1]) => filterProperties(properties, f).map((p) => p.slug);

describe("possession filter", () => {
  it("offers years only, so 'July 2030' groups with 2030", () => {
    const values = filterOptions(properties).possession.map((o) => o.value);
    expect(values.every((v) => /^\d{4}$/.test(v))).toBe(true);
    expect(values).toContain("2030");
  });

  it("matches a month-and-year possession by its year", () => {
    expect(slugs({ possession: "2030" })).toContain("godrej-regal-pavilion");
  });
});

describe("recommended order", () => {
  it("puts featured first, then projects with images, then branded cards", () => {
    const list = filterProperties(properties, {});
    const rank = (p: (typeof list)[number]) => (p.featured ? 0 : p.images?.length || p.cardImage ? 1 : 2);
    const ranks = list.map(rank);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });
});
