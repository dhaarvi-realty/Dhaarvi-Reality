import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { properties } from "@/content/properties";
import { footerNav, mainNav } from "@/content/navigation";
import { PROPERTY_TYPES } from "./format";
import { filterLabel, filterOptions, filterProperties, normalizeType, propertiesHref, propertiesTypeRewrite, readFilters, resultsSummary } from "./filters";
import { CATEGORY_PAGES, type PageCategory } from "./category";
import { suggest } from "./search";
import { publicPath } from "./site";
import type { PropertyType } from "./types";

/**
 * What a link shows: the same parsing PropertyBrowser uses. On a category
 * page (/apartments …) the type comes from the page; on /properties from ?type=.
 */
function open(href: string) {
  const url = new URL(href, "https://dhaarvirealty.in");
  const page = (Object.keys(CATEGORY_PAGES) as PageCategory[]).find((c) => CATEGORY_PAGES[c].path === url.pathname);
  expect(page || url.pathname === "/properties", `${href} opens a listings page`).toBeTruthy();
  const parsed = readFilters((k) => url.searchParams.get(k));
  const filters = page ? { ...parsed, type: page } : parsed;
  const results = filterProperties(properties, filters);
  return { filters, count: results.length, summary: resultsSummary(results.length, filters), results };
}

/** Projects of a type straight from the data (a villa project with apartments counts for both). */
const inData = (t: PropertyType) => properties.filter((p) => p.type === t || p.alsoTypes?.includes(t)).length;

const isCategoryLink = (href: string) => href.includes("type=") || Object.values(CATEGORY_PAGES).some((c) => href === c.path);

/** Every category link in the site: header, footer, Home "Two ways" cards, search suggestions, the Home search bar. */
function categoryLinks() {
  const links: { where: string; label: string; href: string }[] = [];
  for (const l of mainNav) if (isCategoryLink(l.href)) links.push({ where: "header", ...l });
  for (const col of footerNav) for (const l of col.links) if (isCategoryLink(l.href)) links.push({ where: "footer", ...l });
  const home = readFileSync("components/home/TypeCards.tsx", "utf8");
  for (const m of home.matchAll(/href=\{CATEGORY_PAGES\.(apartment|villa)\.path\}/g)) {
    const href = CATEGORY_PAGES[m[1] as PageCategory].path;
    links.push({ where: "home", label: href, href });
  }
  for (const m of home.matchAll(/href="(\/properties\?type=[^"]+)"/g)) links.push({ where: "home", label: m[1], href: m[1] });
  for (const t of ["apartment", "villa"]) {
    links.push({ where: "search bar", label: `Type=${t}`, href: propertiesHref({ type: t }) });
    links.push({ where: "search bar", label: `Type=${t} + area`, href: propertiesHref({ type: t, area: properties.find((p) => p.type.toLowerCase() === t)!.area }) });
  }
  for (const q of ["apartment", "villa", "Apartments", "VILLAS"])
    for (const s of suggest(q).filter((s) => s.kind === "type")) links.push({ where: "search", label: `${q} → ${s.label}`, href: s.href });
  return links;
}

describe("category links → /properties", () => {
  const links = categoryLinks();

  it("finds the header, footer, Home and search links", () => {
    const where = new Set(links.map((l) => l.where));
    expect([...where].sort()).toEqual(["footer", "header", "home", "search", "search bar"]);
    expect(links.filter((l) => l.where === "home")).toHaveLength(2);
    // The nav, footer, Home cards and search open the category pages, never /properties?type=.
    for (const l of links) expect(l.href.startsWith("/apartments") || l.href.startsWith("/villas"), l.href).toBe(true);
  });

  it.each(links.map((l) => [l.where, l.label, l.href] as const))("%s %s (%s) lists the right projects", (_w, _l, href) => {
    const { filters, count, results } = open(href);
    const type = PROPERTY_TYPES.find((t) => t.value === filters.type);
    expect(type, `type in ${href}`).toBeDefined();
    expect(count).toBeGreaterThan(0);
    if (!new URL(href, "https://x").searchParams.has("area")) expect(count).toBe(inData(type!.type));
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

describe("/properties?type= canonical twin (proxy rewrite)", () => {
  const q = (s: string) => new URLSearchParams(s);
  it("rewrites a type with its own page, in any spelling, keeping /properties in the address bar", () => {
    for (const t of ["apartment", "Apartment", "apartments", "APARTMENTS"]) expect(propertiesTypeRewrite("/properties", q(`type=${t}&area=kokapet`))).toBe("/properties-by-type/apartment");
    expect(propertiesTypeRewrite("/properties/", q("type=Villa"))).toBe("/properties-by-type/villa");
  });
  it("leaves everything else alone", () => {
    expect(propertiesTypeRewrite("/properties", q(""))).toBeUndefined();
    expect(propertiesTypeRewrite("/properties", q("type=plot"))).toBeUndefined(); // no /plots page yet
    expect(propertiesTypeRewrite("/properties", q("type=castle"))).toBeUndefined();
    expect(propertiesTypeRewrite("/properties/the-prestige-city", q("type=apartment"))).toBeUndefined();
    expect(propertiesTypeRewrite("/apartments", q("type=apartment"))).toBeUndefined();
  });
});

describe("the twin always shows as /properties", () => {
  it("maps the internal path for path-based UI, and leaves real paths alone", () => {
    expect(publicPath("/properties-by-type/apartment")).toBe("/properties");
    for (const p of ["/properties", "/apartments", "/properties/the-prestige-city", "/"]) expect(publicPath(p)).toBe(p);
  });
});
