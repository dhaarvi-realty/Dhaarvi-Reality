import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { properties } from "@/content/properties";
import { footerNav, mainNav } from "@/content/navigation";
import { PROPERTY_TYPES } from "./format";
import { filterLabel, filterOptions, filterProperties, normalizeType, readFilters, resultsSummary } from "./filters";
import { suggest } from "./search";
import type { PropertyType } from "./types";

/** What /properties shows for a link: the same parsing PropertyBrowser uses. */
function open(href: string) {
  const url = new URL(href, "https://dhaarvirealty.in");
  const filters = readFilters((k) => url.searchParams.get(k));
  const results = filterProperties(properties, filters);
  return { filters, count: results.length, summary: resultsSummary(results.length, filters), results };
}

/** Projects of a type straight from the data (a villa project with apartments counts for both). */
const inData = (t: PropertyType) => properties.filter((p) => p.type === t || p.alsoTypes?.includes(t)).length;

/** Every category link in the site: header, footer, Home "Two ways" cards, search suggestions. */
function categoryLinks() {
  const links: { where: string; label: string; href: string }[] = [];
  for (const l of mainNav) if (l.href.includes("type=")) links.push({ where: "header", ...l });
  for (const col of footerNav) for (const l of col.links) if (l.href.includes("type=")) links.push({ where: "footer", ...l });
  const home = readFileSync("components/home/TypeCards.tsx", "utf8");
  for (const m of home.matchAll(/href="(\/properties\?type=[^"]+)"/g)) links.push({ where: "home", label: m[1], href: m[1] });
  for (const q of ["apartment", "villa", "Apartments", "VILLAS"])
    for (const s of suggest(q).filter((s) => s.kind === "type")) links.push({ where: "search", label: `${q} → ${s.label}`, href: s.href });
  return links;
}

describe("category links → /properties", () => {
  const links = categoryLinks();

  it("finds the header, footer, Home and search links", () => {
    const where = new Set(links.map((l) => l.where));
    expect([...where].sort()).toEqual(["footer", "header", "home", "search"]);
    expect(links.filter((l) => l.where === "home")).toHaveLength(2);
  });

  it.each(links.map((l) => [l.where, l.label, l.href] as const))("%s %s (%s) lists the right projects", (_w, _l, href) => {
    const { filters, count, results } = open(href);
    const type = PROPERTY_TYPES.find((t) => t.value === filters.type);
    expect(type, `type in ${href}`).toBeDefined();
    expect(count).toBeGreaterThan(0);
    expect(count).toBe(inData(type!.type));
    expect(results.every((p) => p.type === type!.type || p.alsoTypes?.includes(type!.type))).toBe(true);
    // The Type dropdown shows the selected type: its value is one of the offered options.
    expect(filterOptions(properties).types.map((o) => o.value)).toContain(filters.type);
  });

  it("the data has apartments and villas", () => {
    expect(inData("Apartment")).toBeGreaterThan(0);
    expect(inData("Villa")).toBeGreaterThan(0);
  });
});

describe("?type= as written elsewhere (shared, typed, profile links)", () => {
  it.each([
    ["apartment", "apartment"],
    ["Apartment", "apartment"],
    ["APARTMENT", "apartment"],
    ["apartments", "apartment"],
    [" Apartments ", "apartment"],
    ["flats", "apartment"],
    ["villa", "villa"],
    ["Villa", "villa"],
    ["Villas", "villa"],
    ["plots", "plot"],
    ["Commercial", "commercial"],
  ])("%j → %s", (raw, value) => {
    expect(normalizeType(raw)).toBe(value);
  });

  it("an unknown type is dropped, never '0 residences'", () => {
    const { filters, count } = open("/properties?type=castle");
    expect(filters.type).toBeUndefined();
    expect(count).toBe(properties.length);
  });

  it.each([
    ["/properties?type=Apartment", "Apartment"],
    ["/properties?type=Villa", "Villa"],
    ["/properties?type=Villas", "Villa"],
  ] as const)("%s counts and labels like the canonical link", (href, t) => {
    const { count, summary, filters } = open(href);
    expect(count).toBe(inData(t));
    expect(summary).toBe(`${inData(t)} ${t.toLowerCase()}${inData(t) === 1 ? "" : "s"}`);
    expect(filterLabel("type", filters.type!)).toBe(t);
  });

  it("area and developer slugs are case-insensitive too", () => {
    const withDev = properties.find((p) => p.developer)!;
    const area = withDev.area;
    const dev = withDev.developer!;
    expect(open(`/properties?area=${area.toUpperCase()}`).count).toBe(open(`/properties?area=${area}`).count);
    expect(open(`/properties?developer=${dev.toUpperCase()}`).count).toBe(open(`/properties?developer=${dev}`).count);
    expect(open(`/properties?area=${area}`).count).toBeGreaterThan(0);
  });
});
