import type { PropertyType } from "./types";

const CRORE = 10_000_000;
const LAKH = 100_000;

function amount(rupees: number): { value: string; unit: "Cr" | "L" } {
  if (rupees >= CRORE) return { value: (rupees / CRORE).toFixed(2), unit: "Cr" };
  return { value: String(Math.round(rupees / LAKH)), unit: "L" };
}

/** "₹3.20 – 3.90 Cr" (SPEC 5); "Price on request" when empty. */
export function formatPrice(min?: number, max?: number): string {
  if (!min && !max) return "Price on request";
  const lo = amount(min ?? max!);
  if (!max || max === min) return `₹${lo.value} ${lo.unit}`;
  const hi = amount(max);
  if (lo.unit === hi.unit) return `₹${lo.value} – ${hi.value} ${hi.unit}`;
  return `₹${lo.value} ${lo.unit} – ${hi.value} ${hi.unit}`;
}

export function formatSqft(range?: { min: number; max: number }): string | undefined {
  if (!range) return undefined;
  const f = (n: number) => n.toLocaleString("en-IN");
  return range.min === range.max ? `${f(range.min)} sq.ft` : `${f(range.min)} – ${f(range.max)} sq.ft`;
}

/** Budget bands from SPEC 5, used by the search bar and /properties filters. */
export const BUDGET_BANDS = [
  { value: "under-1", label: "Under ₹1 Cr" },
  { value: "1-2", label: "₹1 – 2 Cr" },
  { value: "2-5", label: "₹2 – 5 Cr" },
  { value: "5-10", label: "₹5 – 10 Cr" },
  { value: "10-plus", label: "₹10 Cr +" },
] as const;

export const PROPERTY_TYPES: { value: string; label: string; type: PropertyType }[] = [
  { value: "apartment", label: "Apartment", type: "Apartment" },
  { value: "villa", label: "Villa", type: "Villa" },
  { value: "plot", label: "Plot", type: "Plot" },
  { value: "commercial", label: "Commercial", type: "Commercial" },
];

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

/** "Budvel, Rajendra Nagar"; the locality is skipped when the area name already contains it. */
export function placeLine(locality?: string, area?: string): string {
  if (!locality) return area ?? "";
  if (!area || area.toLowerCase().includes(locality.toLowerCase())) return area ?? locality;
  return `${locality}, ${area}`;
}

/**
 * Possession where only a year fits (cards, featured specs, the filter):
 * "July 2030" -> "2030". Values without a year are returned as they are.
 */
export function possessionYear(possession?: string): string | undefined {
  return possession?.match(/\b\d{4}\b/)?.[0] ?? possession;
}
