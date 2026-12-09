import type { Property, PropertyFilters } from "./types";
import { BUDGET_BANDS, PROPERTY_TYPES } from "./format";

export const FILTER_KEYS = ["type", "area", "developer", "budget", "beds", "possession", "sort"] as const satisfies readonly (keyof PropertyFilters)[];

const CRORE = 10_000_000;

/** Rupee range for each budget band value (min inclusive, max exclusive). */
const BUDGET_RANGES: Record<string, [number, number]> = {
  "under-1": [0, 1 * CRORE],
  "1-2": [1 * CRORE, 2 * CRORE],
  "2-5": [2 * CRORE, 5 * CRORE],
  "5-10": [5 * CRORE, 10 * CRORE],
  "10-plus": [10 * CRORE, Infinity],
};

export const SORT_OPTIONS = [
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

/** A value counts as real data only if it is set and isn't a [PLACEHOLDER]. */
export const isReal = (v?: string) => !!v && !v.includes("[PLACEHOLDER]");
const hasPrice = (p: Property) => !!(p.priceMin || p.priceMax);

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
    budget: list.some(hasPrice),
    beds: list.some((p) => p.bhk.length > 0),
    possession: list.some((p) => isReal(p.possession)),
    sort: list.some(hasPrice),
  };
}
export type AvailableFilters = ReturnType<typeof availableFilters>;

export function typeFromParam(value?: string) {
  return PROPERTY_TYPES.find((t) => t.value === value)?.type;
}

function inBudget(p: Property, band: string) {
  const range = BUDGET_RANGES[band];
  if (!range || !hasPrice(p)) return false;
  const lo = p.priceMin ?? p.priceMax!;
  const hi = p.priceMax ?? p.priceMin!;
  return lo < range[1] && hi >= range[0];
}

const priceKey = (p: Property) => p.priceMin ?? p.priceMax;

/**
 * Applies URL filters. Params for filters that aren't available (no data yet)
 * are ignored, so a budget sent from the homepage search bar can't empty the grid.
 */
export function filterProperties(list: Property[], f: PropertyFilters): Property[] {
  const on = availableFilters(list);
  const type = typeFromParam(f.type);
  const result = list.filter(
    (p) =>
      (!f.type || (!!type && (p.type === type || !!p.alsoTypes?.includes(type)))) &&
      (!f.area || p.area === f.area) &&
      (!f.developer || p.developer === f.developer) &&
      (!f.budget || !on.budget || inBudget(p, f.budget)) &&
      (!f.beds || !on.beds || p.bhk.some((b) => String(b) === f.beds)) &&
      (!f.possession || !on.possession || p.possession === f.possession),
  );

  const byOrder = (a: Property, b: Property) => a.order - b.order;
  if (on.sort && (f.sort === "price-asc" || f.sort === "price-desc")) {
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
  return result.sort(byOrder);
}

/** Distinct option lists drawn from the data itself. */
export function filterOptions(list: Property[]) {
  const types = PROPERTY_TYPES.filter((t) => list.some((p) => p.type === t.type || p.alsoTypes?.includes(t.type)));
  const beds = [...new Set(list.flatMap((p) => p.bhk))].sort((a, b) => a - b);
  const possession = [...new Set(list.map((p) => p.possession).filter(isReal))].sort();
  return {
    types: types.map(({ value, label }) => ({ value, label })),
    budget: BUDGET_BANDS.map(({ value, label }) => ({ value, label })),
    beds: beds.map((b) => ({ value: String(b), label: `${b} BHK` })),
    possession: possession.map((v) => ({ value: v, label: v })),
  };
}

/** True when any filter that has data is set. */
export function hasActiveFilters(f: PropertyFilters, on: AvailableFilters) {
  return FILTER_KEYS.some((k) => k !== "sort" && f[k] && on[k]);
}
