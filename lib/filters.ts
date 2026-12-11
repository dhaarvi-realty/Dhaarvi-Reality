import type { Property, PropertyFilters } from "./types";
import { BUDGETS, budgetBand, PROPERTY_TYPES, possessionYear as possessionLabel } from "./format";
import { categoryPath, isRent, liveCategoryPages } from "./category";
import { searchProperties } from "./search";
import { TYPE_TWIN_PREFIX } from "./site";
import { properties } from "@/content/properties";
import { areaBySlug } from "@/content/areas";
import { developerBySlug } from "@/content/developers";

export const FILTER_KEYS = ["q", "deal", "type", "area", "developer", "budget", "beds", "possession", "sort"] as const satisfies readonly (keyof PropertyFilters)[];
/** Filters that narrow the list (everything but sort). */
export type FacetKey = Exclude<keyof PropertyFilters, "sort">;

/** Buy / Rent choices (`deal`), offered only when a rent listing exists. */
export const DEAL_OPTIONS = [
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
];

/** "" = Recommended: best search match first, otherwise the site's own order. */
export const SORT_DEFAULT_LABEL = "Recommended";
export const SORT_OPTIONS = [
  { value: "possession", label: "Possession soonest" },
  { value: "name", label: "Name A–Z" },
];
const PRICE_SORT_OPTIONS = [
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];
/** Sort choices; price sorts appear once any listing has a price. */
export const sortOptions = (on: AvailableFilters) => (on.budget ? [...SORT_OPTIONS, ...PRICE_SORT_OPTIONS] : SORT_OPTIONS);

/** A value counts as real data only if it is set and isn't a [PLACEHOLDER]. */
export const isReal = (v?: string) => !!v && !v.includes("[PLACEHOLDER]");
const hasPrice = (p: Property) => !isRent(p) && !!(p.priceMin || p.priceMax);
const hasRent = (p: Property) => isRent(p) && !!p.commercial?.rentPerMonth;

/**
 * Which filters have data behind them. A filter is offered only when at least
 * one property has a value for it, so budget, beds and possession appear by
 * themselves once real listings carry prices, bedrooms and dates.
 */
export function availableFilters(list: Property[]) {
  return {
    type: list.length > 0,
    area: list.length > 0,
    developer: list.length > 0,
    budget: list.some(hasPrice) || list.some(hasRent),
    deal: list.some(isRent),
    beds: list.some((p) => p.bhk.length > 0),
    possession: list.some((p) => isReal(p.possession)),
    q: true,
    sort: true,
  };
}
export type AvailableFilters = ReturnType<typeof availableFilters>;

/** Other words people use for a type in a link: plurals are handled separately. */
const TYPE_ALIASES: Record<string, string> = { flat: "apartment", flats: "apartment", land: "plot", office: "commercial", shop: "commercial" };

/**
 * A ?type= value as written anywhere (our links, a shared or typed URL, a
 * profile link): "apartment", "Apartment", "APARTMENTS", "villas", "flats"
 * → the canonical value ("apartment"). Unknown values → undefined.
 */
export function normalizeType(value?: string | null): string | undefined {
  const v = value?.trim().toLowerCase();
  if (!v) return undefined;
  const word = TYPE_ALIASES[v] ?? v;
  const t = PROPERTY_TYPES.find((t) => t.value === word || `${t.value}s` === word || t.label.toLowerCase() === word);
  return t?.value;
}

export function typeFromParam(value?: string) {
  const v = normalizeType(value);
  return PROPERTY_TYPES.find((t) => t.value === v)?.type;
}

/**
 * Filters from the URL, normalised: type through normalizeType (an unknown
 * type is dropped, never "0 results"), area and developer slugs lower-cased.
 * /properties rewrites the address when this differs from what it was given.
 */
export function readFilters(get: (key: string) => string | null): PropertyFilters {
  const out: PropertyFilters = {};
  for (const k of FILTER_KEYS) {
    const raw = get(k)?.trim();
    if (!raw) continue;
    const v = k === "type" ? normalizeType(raw) : k === "area" || k === "developer" ? raw.toLowerCase() : raw;
    if (v) out[k] = v;
  }
  return out;
}

/** Sale bands match the price range; rent bands (value "rent-…") match the monthly rent. */
function inBudget(p: Property, value: string) {
  const band = budgetBand(value);
  if (!band) return false;
  if (value.startsWith("rent-")) {
    const rent = hasRent(p) ? p.commercial!.rentPerMonth! : undefined;
    return rent !== undefined && rent >= band.min && rent < band.max;
  }
  if (!hasPrice(p)) return false;
  const lo = p.priceMin ?? p.priceMax!;
  const hi = p.priceMax ?? p.priceMin!;
  return lo < band.max && hi >= band.min;
}

const inDeal = (p: Property, deal: string) => (deal === "rent" ? isRent(p) : deal === "buy" ? !isRent(p) : true);

/** Sorting key: the monthly rent for rent listings, else the price. */
const priceKey = (p: Property) => (isRent(p) ? p.commercial?.rentPerMonth : (p.priceMin ?? p.priceMax));
const possessionYear = (p: Property) => Number(p.possession?.match(/\d{4}/)?.[0] ?? Infinity);

/**
 * Applies URL filters. Params for filters that aren't available (no data yet)
 * are ignored, so a budget sent from the homepage search bar can't empty the grid.
 * `q` runs the text search (lib/search.ts); with the default sort its ranking wins.
 */
export function filterProperties(list: Property[], f: PropertyFilters): Property[] {
  const on = availableFilters(list);
  const type = typeFromParam(f.type);
  const q = f.q?.trim();
  const rank = new Map<string, number>();
  if (q) searchProperties(q).forEach((r, i) => rank.set(r.property.slug, i));

  const result = list.filter(
    (p) =>
      (!q || rank.has(p.slug)) &&
      (!f.deal || !on.deal || inDeal(p, f.deal)) &&
      (!f.type || (!!type && (p.type === type || !!p.alsoTypes?.includes(type)))) &&
      (!f.area || p.area === f.area) &&
      (!f.developer || p.developer === f.developer) &&
      (!f.budget || !on.budget || inBudget(p, f.budget)) &&
      (!f.beds || !on.beds || p.bhk.some((b) => String(b) === f.beds)) &&
      (!f.possession || !on.possession || possessionLabel(p.possession) === f.possession),
  );

  const byOrder = (a: Property, b: Property) => a.order - b.order;
  // Recommended: featured first, then projects with real images, then branded cards, then `order`.
  const hasImage = (p: Property) => (p.images?.length || p.cardImage ? 1 : 0);
  const recommended = (a: Property, b: Property) =>
    Number(b.featured) - Number(a.featured) || hasImage(b) - hasImage(a) || byOrder(a, b);
  if (f.sort === "possession") return result.sort((a, b) => possessionYear(a) - possessionYear(b) || byOrder(a, b));
  if (f.sort === "name") return result.sort((a, b) => a.name.replace(/^The /, "").localeCompare(b.name.replace(/^The /, "")));
  if (on.budget && (f.sort === "price-asc" || f.sort === "price-desc")) {
    const dir = f.sort === "price-asc" ? 1 : -1;
    return result.sort((a, b) => {
      const pa = priceKey(a);
      const pb = priceKey(b);
      if (pa == null && pb == null) return byOrder(a, b);
      if (pa == null) return 1; // unpriced last either way
      if (pb == null) return -1;
      return (pa - pb) * dir;
    });
  }
  if (q) return result.sort((a, b) => rank.get(a.slug)! - rank.get(b.slug)!);
  return result.sort(recommended);
}

/**
 * How many results each option of one filter would give, keeping every other
 * filter (and the text query) as it is. Drives the counts in the dropdowns.
 */
export function facetCounts(list: Property[], f: PropertyFilters, key: FacetKey, values: string[]): Record<string, number> {
  return Object.fromEntries(values.map((v) => [v, filterProperties(list, { ...f, [key]: v, sort: undefined }).length]));
}

/** Adds counts to options and drops the ones that would give nothing, except the current value. */
export function withCounts<O extends { value: string; label: string }>(
  list: Property[],
  f: PropertyFilters,
  key: FacetKey,
  options: O[],
): (O & { count: number })[] {
  const counts = facetCounts(list, f, key, options.map((o) => o.value));
  return options.map((o) => ({ ...o, count: counts[o.value] })).filter((o) => o.count > 0 || o.value === f[key]);
}

/**
 * Distinct option lists drawn from the data itself. Budget bands are the
 * monthly rent bands while Rent is selected, else the sale bands.
 */
export function filterOptions(list: Property[], deal?: string) {
  const types = PROPERTY_TYPES.filter((t) => list.some((p) => p.type === t.type || p.alsoTypes?.includes(t.type)));
  const beds = [...new Set(list.flatMap((p) => p.bhk))].sort((a, b) => a - b);
  const possession = [...new Set(list.map((p) => possessionLabel(p.possession)).filter((v): v is string => isReal(v)))].sort();
  return {
    types: types.map(({ value, label }) => ({ value, label })),
    budget: (deal === "rent" ? BUDGETS.rent : BUDGETS.sale).map(({ value, label }) => ({ value, label })),
    deal: DEAL_OPTIONS,
    beds: beds.map((b) => ({ value: String(b), label: `${b} BHK` })),
    possession: possession.map((v) => ({ value: v, label: v })),
  };
}

/** True when any filter that has data is set. */
export function hasActiveFilters(f: PropertyFilters, on: AvailableFilters) {
  return activeFacets(f, on).length > 0;
}

/** Readable label for one active filter, used on chips: "Kokapet", "3 BHK", "“kphb”". */
export function filterLabel(key: FacetKey, value: string): string {
  switch (key) {
    case "q":
      return `“${value}”`;
    case "type":
      return PROPERTY_TYPES.find((t) => t.value === normalizeType(value))?.label ?? value;
    case "area":
      return areaBySlug(value)?.name ?? value;
    case "developer":
      return developerBySlug(value)?.name ?? value;
    case "beds":
      return `${value} BHK`;
    case "possession":
      return `Possession ${value}`;
    case "budget":
      return budgetBand(value)?.label ?? value;
    case "deal":
      return value === "rent" ? "For rent" : "For sale";
  }
}

/** Active filters that narrow the list, in display order. */
export function activeFacets(f: PropertyFilters, on: AvailableFilters): { key: FacetKey; value: string }[] {
  return FILTER_KEYS.filter((k): k is FacetKey => k !== "sort" && !!f[k]?.trim() && on[k]).map((key) => ({ key, value: f[key]!.trim() }));
}

/** "4 residences in Rajendra Nagar", "2 villas by Vaishnaoi Group", "1 residence matching “kphb”". */
export function resultsSummary(n: number, f: PropertyFilters): string {
  const type = PROPERTY_TYPES.find((t) => t.value === normalizeType(f.type));
  const noun = type ? type.noun : f.deal === "rent" ? "listing" : "residence";
  let text = `${n} ${noun}${n === 1 ? "" : "s"}`;
  if (f.deal === "rent") text += " for rent";
  if (f.beds) text += ` with ${f.beds} BHK`;
  if (f.developer) text += ` by ${filterLabel("developer", f.developer)}`;
  if (f.area) text += ` in ${filterLabel("area", f.area)}`;
  if (f.possession) text += `, possession ${f.possession}`;
  if (f.budget) text += `, ${filterLabel("budget", f.budget)}`;
  if (f.q?.trim()) text += ` matching ${filterLabel("q", f.q.trim())}`;
  return text;
}

/**
 * When nothing matches: what dropping one filter would give, most results first.
 * Powers the "nearest alternatives" in the empty state.
 */
export function nearestAlternatives(list: Property[], f: PropertyFilters, on: AvailableFilters, limit = 3) {
  return activeFacets(f, on)
    .map(({ key, value }) => ({ key, value, count: filterProperties(list, { ...f, [key]: undefined }).length }))
    .filter((a) => a.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/**
 * Where a search goes, from the non-empty values: the category page when a
 * type with its own page is chosen (/apartments?area=kokapet), else
 * /properties?….
 */
export function propertiesHref(f: PropertyFilters): string {
  const type = normalizeType(f.type);
  const page = categoryPath(type);
  const rest = Object.entries(page ? { ...f, type: undefined } : f).filter(([, v]) => v?.trim()) as [string, string][];
  const qs = new URLSearchParams(rest).toString();
  const base = page ?? "/properties";
  return qs ? `${base}?${qs}` : base;
}

/**
 * /properties?type=<category with a page> → the prerendered twin in
 * app/(site)/properties-by-type (same page, canonical = the category page);
 * used by proxy.ts. Any other address: undefined (no rewrite).
 */
export function propertiesTypeRewrite(pathname: string, search: URLSearchParams, list: Property[] = properties): string | undefined {
  if (pathname !== "/properties" && pathname !== "/properties/") return undefined;
  const type = normalizeType(search.get("type"));
  return type && (liveCategoryPages(list) as string[]).includes(type) ? `${TYPE_TWIN_PREFIX}${type}` : undefined;
}
