import type { Category, Property, PropertyType } from "./types";
import { formatAmount, formatPrice, formatRent, formatSqft, formatSqYd, PROPERTY_TYPES } from "./format";
import { properties } from "@/content/properties";
import { developerBySlug } from "@/content/developers";

// Categories (apartments, villas, plots, commercial) and what is visible.
// Rule: a category with no listings doesn't exist on the site: no nav item,
// no /plots or /commercial page, no filter or enquiry option, no sitemap
// entry. Every function takes the list so tests can pass their own; the
// default is the site's listings (in `npm run dev` that includes the samples).

export const CATEGORY_TYPE: Record<Category, PropertyType> = {
  apartment: "Apartment",
  villa: "Villa",
  plot: "Plot",
  commercial: "Commercial",
};

/** The main category of a listing. */
export const categoryOf = (p: Property): Category => p.type.toLowerCase() as Category;
export const isRent = (p: Property) => p.listing === "rent";
/** Plots and commercial spaces have their own facts, cards and pages. */
export const isLand = (p: Property) => p.type === "Plot";
export const isCommercial = (p: Property) => p.type === "Commercial";

export const inCategory = (p: Property, c: Category) => p.type === CATEGORY_TYPE[c] || !!p.alsoTypes?.includes(CATEGORY_TYPE[c]);
export const listingsIn = (c: Category, list: Property[] = properties) => list.filter((p) => inCategory(p, c));
export const hasListings = (c: Category, list: Property[] = properties) => list.some((p) => inCategory(p, c));
export const hasRentListings = (list: Property[] = properties) => list.some(isRent);

/** The categories with their own browse page. */
export const CATEGORY_PAGES = {
  plot: {
    path: "/plots",
    nav: "Plots",
    eyebrow: "Plots",
    title: ["Plots", "across Hyderabad."],
    intro: "Open plots in approved layouts across Hyderabad, with the approval and RERA details for each.",
  },
  commercial: {
    path: "/commercial",
    nav: "Commercial",
    eyebrow: "Commercial",
    title: ["Commercial spaces", "for rent."],
    intro: "Offices, shops and showrooms for rent across Hyderabad, with the lease terms set out for each.",
  },
} as const satisfies Partial<Record<Category, { path: string; nav: string; eyebrow: string; title: readonly [string, string]; intro: string }>>;
export type PageCategory = keyof typeof CATEGORY_PAGES;
export const PAGE_CATEGORIES = Object.keys(CATEGORY_PAGES) as PageCategory[];

/** Category pages that exist: only those with listings. */
export const liveCategoryPages = (list: Property[] = properties) => PAGE_CATEGORIES.filter((c) => hasListings(c, list));

/** Nav links for the category pages that exist ("Plots", "Commercial"). */
export const categoryNavLinks = (list: Property[] = properties) =>
  liveCategoryPages(list).map((c) => ({ label: CATEGORY_PAGES[c].nav, href: CATEGORY_PAGES[c].path }));

/** Enquiry form "Interested in" options: every type that has listings. */
export const interestOptions = (list: Property[] = properties) =>
  PROPERTY_TYPES.filter((t) => list.some((p) => p.type === t.type || p.alsoTypes?.includes(t.type))).map((t) => ({
    value: t.value,
    label: t.enquiryLabel,
  }));

/** Champagne tag on a plot or commercial card: "Plots", "For rent", "Commercial". */
export function categoryTag(p: Property): string | undefined {
  if (isRent(p)) return "For rent";
  if (isLand(p)) return "Plots";
  if (isCommercial(p)) return "Commercial";
  return undefined;
}

/** "Plot (for sale)", "Commercial (for rent)", "Apartment (for sale)". */
export const categoryLabel = (p: Property) => `${p.type} (${isRent(p) ? "for rent" : "for sale"})`;

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Office", "Shop"... or "Commercial space". */
export const spaceLabel = (p: Property) => (p.commercial?.spaceType ? capitalise(p.commercial.spaceType) : "Commercial space");

/** "East, North facing". */
export const facingLabel = (p: Property) => (p.plot?.facing?.length ? `${p.plot.facing.join(", ")} facing` : undefined);

/** "HMDA" or "HMDA · DTCP": the authorities whose approval numbers are on file. */
export const approvalLabel = (p: Property) =>
  p.plot?.approvals?.length ? `${[...new Set(p.plot.approvals.map((a) => a.authority))].join(" · ")} approved` : undefined;

export const fitOutLabel = (p: Property) => (p.commercial?.fitOut ? capitalise(p.commercial.fitOut) : undefined);

/**
 * The card's key line, skipping what isn't known.
 * Plots: sizes · facing · approval. Commercial: sq.ft · fit-out · rent.
 * Homes: configuration · sq.ft.
 */
export function keyLine(p: Property): string {
  const parts = isLand(p)
    ? [formatSqYd(p.plot?.plotSizeSqYd), facingLabel(p), approvalLabel(p)]
    : isCommercial(p)
      ? [formatSqft(p.areaSqft), fitOutLabel(p), isRent(p) && p.commercial?.rentPerMonth ? formatRent(p.commercial.rentPerMonth) : undefined]
      : [p.configuration, formatSqft(p.areaSqft)];
  return parts.filter(Boolean).join(" · ");
}

/** The headline price: rent per month, total price, plot rate, or "… on request". */
export function priceLine(p: Property): string {
  if (isRent(p)) return formatRent(p.commercial?.rentPerMonth);
  if (!p.priceMin && !p.priceMax && p.plot?.pricePerSqYd) return `${formatAmount(p.plot.pricePerSqYd)} / sq.yd`;
  return formatPrice(p.priceMin, p.priceMax);
}

/** Label over the price: "Rent" (the amount says "/ month") or "Price". */
export const priceHeading = (p: Property) => (isRent(p) ? "Rent" : "Price");

/** "this plot", "this space", "this home": button and message wording. */
export const listingNoun = (p: Property) => (isLand(p) ? "plot" : isCommercial(p) ? "space" : "home");

export type Fact = { label: string; value: string };
const facts = (list: { label: string; value?: string | false }[]): Fact[] =>
  list.filter((f): f is Fact => typeof f.value === "string" && f.value.length > 0);

const reraFact = (p: Property) => p.rera.map((r) => r.number).join(" · ") || undefined;
const approvalsText = (p: Property) => p.plot?.approvals?.map((a) => `${a.authority} ${a.number}`).join(" · ");

/** The hero's key-facts bar, per category: only the facts this listing has. */
export function heroFacts(p: Property): Fact[] {
  if (isLand(p))
    return facts([
      { label: "Plot sizes", value: formatSqYd(p.plot?.plotSizeSqYd) },
      { label: "Facing", value: p.plot?.facing?.join(", ") },
      { label: "Extent", value: p.plot?.extentAcres ? `${p.plot.extentAcres} acres` : undefined },
      { label: "Approval", value: approvalsText(p) },
      { label: "TS RERA", value: reraFact(p) },
      { label: "Status", value: p.status },
    ]);
  if (isCommercial(p))
    return facts([
      { label: "Space", value: p.commercial?.spaceType && spaceLabel(p) },
      { label: "Size", value: formatSqft(p.areaSqft) },
      { label: "Fit-out", value: fitOutLabel(p) },
      { label: "Floor", value: p.commercial?.floor },
      { label: "Available from", value: p.commercial?.availableFrom },
      { label: "TS RERA", value: reraFact(p) },
    ]);
  return facts([
    { label: "Configuration", value: p.configuration },
    { label: "Size", value: formatSqft(p.areaSqft) },
    { label: "Possession", value: p.possession },
    { label: "TS RERA", value: reraFact(p) },
    { label: "Status", value: p.status },
  ]);
}

/** Rows of the info card beside the content (price is shown above them). */
export function infoRows(p: Property): Fact[] {
  const developer = developerBySlug(p.developer)?.name;
  const rera = p.rera.map((r) => ({ label: r.label ? `RERA · ${r.label}` : "TS RERA", value: r.number }));
  if (isLand(p))
    return facts([
      { label: "Layout", value: p.plot?.layoutName },
      { label: "Plot sizes", value: formatSqYd(p.plot?.plotSizeSqYd) },
      { label: "Rate", value: p.plot?.pricePerSqYd && (p.priceMin || p.priceMax) ? `${formatAmount(p.plot.pricePerSqYd)} / sq.yd` : undefined },
      { label: "Facing", value: p.plot?.facing?.join(", ") },
      { label: "Developer", value: developer },
      ...(p.plot?.approvals ?? []).map((a) => ({ label: `${a.authority} approval`, value: a.number })),
      ...rera,
    ]);
  if (isCommercial(p))
    return facts([
      { label: "Space", value: p.commercial?.spaceType && spaceLabel(p) },
      { label: "Size", value: formatSqft(p.areaSqft) },
      { label: "Fit-out", value: fitOutLabel(p) },
      { label: "Floor", value: p.commercial?.floor },
      { label: "Available from", value: p.commercial?.availableFrom },
      { label: "Developer", value: developer },
      ...rera,
    ]);
  return facts([
    { label: "Configuration", value: p.configuration },
    { label: "Size", value: formatSqft(p.areaSqft) },
    { label: "Possession", value: p.possession },
    { label: "Developer", value: developer },
    ...rera,
  ]);
}

/** Commercial "Lease terms" table: only the terms on file. */
export function leaseTerms(p: Property): Fact[] {
  const c = p.commercial;
  if (!c) return [];
  return facts([
    { label: isRent(p) ? "Rent per month" : "Price", value: isRent(p) ? (c.rentPerMonth ? formatAmount(c.rentPerMonth) : undefined) : undefined },
    { label: "Security deposit", value: c.deposit ? formatAmount(c.deposit) : undefined },
    { label: "Maintenance", value: c.maintenance ? `${formatAmount(c.maintenance)} / month` : undefined },
    { label: "Lock-in", value: c.lockInMonths ? `${c.lockInMonths} months` : undefined },
    { label: "Available from", value: c.availableFrom },
    { label: "Fit-out", value: fitOutLabel(p) },
    { label: "Floor", value: c.floor },
    { label: "Parking", value: c.parking },
  ]);
}

/** WhatsApp message: names the listing, and says "for rent" where it applies. */
export const whatsappMessage = (p: Property) =>
  `Hello Dhaarvi Realty, I'd like to know more about ${p.name}${isRent(p) ? " (for rent)" : isLand(p) ? " (plots)" : ""}.`;
