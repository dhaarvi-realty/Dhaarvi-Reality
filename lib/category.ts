import type { Category, Property, PropertyType } from "./types";
import { formatAmount, formatPrice, formatRent, formatSqft, formatSqYd, plural, PROPERTY_TYPES } from "./format";
import { properties } from "@/content/properties";
import { developerBySlug } from "@/content/developers";
import { areas } from "@/content/areas";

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

/**
 * The category pages (/apartments, /villas, /plots, /commercial), each with
 * its own hero (components/properties/CategoryHero.tsx). All four pages
 * always exist and are indexed: /plots and /commercial are requirement pages
 * (enquiry form, guide, areas) until listings arrive, then show them too.
 * `intro` is the one line of the illustrated hero (a category without real
 * photos).
 */
export const CATEGORY_PAGES = {
  apartment: {
    path: "/apartments",
    nav: "Apartments",
    eyebrow: "Apartments",
    title: ["Apartments", "across Hyderabad."],
    intro: "Tell us the size, area and budget you have in mind, and our team will shortlist apartments with you.",
  },
  villa: {
    path: "/villas",
    nav: "Villas",
    eyebrow: "Villas",
    title: ["Villas", "with room to breathe."],
    intro: "Tell us the size, area and budget you have in mind, and our team will shortlist villas with you.",
  },
  plot: {
    path: "/plots",
    nav: "Plots",
    eyebrow: "Plots",
    title: ["Plots", "across Hyderabad."],
    intro: "Tell us the plot size, area and budget you have in mind, and our team will shortlist options with you.",
  },
  commercial: {
    path: "/commercial",
    nav: "Commercial",
    eyebrow: "Commercial",
    title: ["Commercial spaces", "for rent."],
    intro: "Tell us the size, area and budget you have in mind, and our team will shortlist spaces with you.",
  },
} as const satisfies Record<Category, { path: string; nav: string; eyebrow: string; title: readonly [string, string]; intro: string }>;
export type PageCategory = keyof typeof CATEGORY_PAGES;
export const PAGE_CATEGORIES = Object.keys(CATEGORY_PAGES) as PageCategory[];

/**
 * The category page for a ?type= value ("apartment" → "/apartments"), only
 * while it has listings: filters and search lead to listings, so an empty
 * category stays out of them (its requirement page is reached from the nav).
 */
export const categoryPath = (type?: string, list: Property[] = properties) =>
  type && type in CATEGORY_PAGES && hasListings(type as PageCategory, list) ? CATEGORY_PAGES[type as PageCategory].path : undefined;

/** Category pages with listings (the others are requirement pages). */
export const liveCategoryPages = (list: Property[] = properties) => PAGE_CATEGORIES.filter((c) => hasListings(c, list));

/** Nav links for every category page: Apartments, Villas, Plots, Commercial. */
export const categoryNavLinks = () => PAGE_CATEGORIES.map((c) => ({ label: CATEGORY_PAGES[c].nav, href: CATEGORY_PAGES[c].path }));

/**
 * "Areas we cover" link on a requirement page: the category filtered to the
 * area once the category has listings, else every project we represent there.
 */
export const categoryAreaHref = (c: PageCategory, area: string, list: Property[] = properties) =>
  hasListings(c, list) ? `${CATEGORY_PAGES[c].path}?area=${area}` : `/properties?area=${area}`;

/**
 * Enquiry form "Interested in" options: every type, always. They describe what
 * the visitor is looking for (a requirement), not what is listed, so Plots and
 * Commercial space are offered before any plot or commercial listing exists.
 */
export const interestOptions = () => PROPERTY_TYPES.map((t) => ({ value: t.value, label: t.enquiryLabel }));

/** ?interest= value → a known "Interested in" option ("" when unknown). */
export const interestFromParam = (v: string | null | undefined) => PROPERTY_TYPES.find((t) => t.value === v)?.value ?? "";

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

/* ---------- Home "Homes, land and spaces to work" section ---------- */

const withType = (list: Property[], t: PropertyType) => list.filter((p) => p.type === t || p.alsoTypes?.includes(t)).length;

/**
 * Count line of a "Beyond homes" card, only when that category has listings:
 * "3 layouts", "2 spaces for rent" ("2 spaces" when some are for sale).
 */
export function categoryCountLine(c: PageCategory, list: Property[] = properties): string | undefined {
  const items = listingsIn(c, list);
  if (items.length === 0) return undefined;
  if (c === "plot") return plural(items.length, "layout");
  return `${plural(items.length, "space")}${items.every(isRent) ? " for rent" : ""}`;
}

/**
 * Intro under the heading, from the listings: "9 apartment projects and 2 with
 * villas across 5 Hyderabad areas, plus plots and commercial spaces on
 * request." Plots and commercial are counted once they have listings ("plus 3
 * plot layouts and 2 commercial spaces for rent."); a category without
 * listings stays "on request", never a count.
 */
export function homeCategoriesIntro(list: Property[] = properties): string {
  const homes = `${plural(withType(list, "Apartment"), "apartment project")} and ${withType(list, "Villa")} with villas across ${areas.length} Hyderabad areas`;
  const plots = listingsIn("plot", list).length;
  const spaces = listingsIn("commercial", list);
  const listed = [
    plots > 0 && plural(plots, "plot layout"),
    spaces.length > 0 && `${plural(spaces.length, "commercial space")}${spaces.every(isRent) ? " for rent" : ""}`,
  ].filter(Boolean);
  const onRequest = [plots === 0 && "plots", spaces.length === 0 && "commercial spaces"].filter(Boolean);
  const extra =
    listed.length === 0
      ? `plus ${onRequest.join(" and ")} on request`
      : `plus ${listed.join(" and ")}${onRequest.length ? `, and ${onRequest.join(" and ")} on request` : ""}`;
  return `${homes}, ${extra}.`;
}

/** WhatsApp message for a requirement (a "Beyond homes" card, an illustrated category hero). */
const REQUIREMENT: Record<PageCategory, string> = {
  apartment: "Hello Dhaarvi Realty, I'm looking for an apartment. Could your team help?",
  villa: "Hello Dhaarvi Realty, I'm looking for a villa. Could your team help?",
  plot: "Hello Dhaarvi Realty, I'm looking for a plot. Could your team help?",
  commercial: "Hello Dhaarvi Realty, I'm looking for a commercial space for rent. Could your team help?",
};
export const requirementMessage = (c: PageCategory) => REQUIREMENT[c];
