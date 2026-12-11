import type { Category, ImageRef, Property } from "./types";
import { CATEGORY_TYPE, listingsIn } from "./category";
import { formatSqft, formatSqYd, possessionYear } from "./format";
import { DENSITIES, MAX_SCALE, scaleIn } from "./gallery";
import { coverOf, properties } from "@/content/properties";
import { areaBySlug } from "@/content/areas";
import { developerBySlug } from "@/content/developers";
import { imageSizes } from "@/content/image-sizes";
import { categoryHeroImages } from "@/content/category-heroes";

// The category page hero (components/properties/CategoryHero.tsx), from the
// data only: a photo hero when the category has real covers that fill the
// frame without stretching, else the illustrated hero.

export const HERO_MAX_IMAGES = 3;

const span = (lo: number, hi: number) => (lo === hi ? String(lo) : `${lo}–${hi}`);

/**
 * The photo frame (CSS px) at the extremes of each layout, for the stretch
 * rule. The CSS in CategoryHero matches: phones vw − 24px × 50svh; md the
 * container × min(60svh, 520px); lg the container (≤ 1112px) × min(80svh, 672px).
 * Heights are maxima, so shorter screens only draw images smaller.
 */
export const HERO_FRAMES: Record<string, [number, number]> = {
  "phone 390": [366, 422],
  "phone 767": [743, 466],
  "md 768": [688, 520],
  "md 1023": [943, 520],
  "lg 1024": [896, 672],
  "lg 1440": [1112, 672],
};
export const HERO_HEIGHT = { md: 520, lg: 672 } as const;

/** True when `src` stays within MAX_SCALE (1.25×) in every frame, at 1× and 2×. */
export const fitsHero = (src: string) =>
  !!imageSizes[src] && Object.values(HERO_FRAMES).every((box) => DENSITIES.every((d) => scaleIn(src, box, d) <= MAX_SCALE));

/** A spotlight slide: a project's cover plus its caption (name, developer, area, one key fact, link). */
export type HeroImage = ImageRef & {
  slug: string;
  name: string;
  developer: string;
  area: string;
  /** "2–4 BHK" when known for this category, else "Possession 2031", else nothing. */
  fact?: string;
  href: string;
  width: number;
  height: number;
};

/** A listing's main category is this one (The Prestige City is an apartment project that also has villas). */
const isMain = (p: Property, c: Category) => p.type === CATEGORY_TYPE[c];

const byFeaturedThenOrder = (a: Property, b: Property) => Number(b.featured) - Number(a.featured) || a.order - b.order;

/**
 * Up to 3 photos for a category's hero: the images named in
 * content/category-heroes.ts, else the covers of listings whose main type is
 * the category, featured first. Never a sample photo; only images that pass
 * the 1.25× rule in every frame. Empty → the illustrated hero.
 */
export function heroImages(c: Category, list: Property[] = properties): HeroImage[] {
  const own = listingsIn(c, list).sort(byFeaturedThenOrder);
  const named = categoryHeroImages[c];
  const candidates: { p: Property; img: ImageRef }[] = named
    ? named.flatMap((src) => {
        const p = own.find((x) => x.images?.some((i) => i.src === src));
        const img = p?.images?.find((i) => i.src === src);
        return p && img ? [{ p, img }] : [];
      })
    : own.filter((p) => isMain(p, c)).flatMap((p) => (coverOf(p) ? [{ p, img: coverOf(p)! }] : []));
  return candidates
    .filter(({ img }) => !img.sample && fitsHero(img.src))
    .slice(0, HERO_MAX_IMAGES)
    .map(({ p, img }) => ({
      ...img,
      slug: p.slug,
      name: p.name,
      developer: developerBySlug(p.developer ?? "")?.name ?? "",
      area: areaBySlug(p.area)?.name ?? "",
      fact: keyFact(p, c),
      href: `/properties/${p.slug}`,
      width: imageSizes[img.src][0],
      height: imageSizes[img.src][1],
    }));
}

const bhkSpan = (bhk: number[]) => (bhk.length ? `${span(Math.min(...bhk), Math.max(...bhk))} BHK` : undefined);

/** One key fact for a caption: the BHK range when the project's main type is the category, else its possession year. */
function keyFact(p: Property, c: Category): string | undefined {
  if (isMain(p, c) && p.bhk.length) return bhkSpan(p.bhk);
  const year = possessionYear(p.possession);
  return year ? `Possession ${year}` : undefined;
}

/**
 * "From Prestige Group, Godrej Properties, Vaishnaoi Group and 2 more": the
 * category's developers, most listings first (up to 3 named).
 */
export function developerLine(c: Category, list: Property[] = properties): string | undefined {
  const counts = new Map<string, number>();
  // Ties keep the spotlight order (featured first, then by order).
  for (const p of listingsIn(c, list).sort(byFeaturedThenOrder)) if (p.developer) counts.set(p.developer, (counts.get(p.developer) ?? 0) + 1);
  const names = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([slug]) => developerBySlug(slug)?.name ?? slug);
  if (names.length === 0) return undefined;
  const shown = names.slice(0, 3);
  const rest = names.length - shown.length;
  const list_ = rest > 0 ? `${shown.join(", ")} and ${rest} more` : shown.length > 1 ? `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}` : shown[0];
  return `From ${list_}.`;
}

/**
 * The category facts under the headline, from the data: the count, then
 * BHK range · sizes · possession years. Each of those shows only when every
 * listing in the category has it, otherwise it is left out (same rule for
 * all four categories). BHK counts only when every listing's main type is
 * the category (The Prestige City's BHKs are its apartments, not its
 * villas). Sizes: sq.yd for plots, sq.ft otherwise.
 */
export function heroFacts(c: Category, list: Property[] = properties): string[] {
  const items = listingsIn(c, list);
  if (items.length === 0) return [];
  const noun = c === "plot" ? "layout" : c === "commercial" ? "space" : "project";
  const facts = [`${items.length} ${noun}${items.length === 1 ? "" : "s"}`];

  if (items.every((p) => isMain(p, c) && p.bhk.length)) facts.push(bhkSpan(items.flatMap((p) => p.bhk))!);

  const sizes = items.map((p) => (c === "plot" ? p.plot?.plotSizeSqYd : p.areaSqft));
  if (sizes.every(Boolean)) {
    const all = sizes as { min: number; max: number }[];
    const r = { min: Math.min(...all.map((s) => s.min)), max: Math.max(...all.map((s) => s.max)) };
    facts.push((c === "plot" ? formatSqYd : formatSqft)(r)!);
  }

  const years = items.map((p) => Number(possessionYear(p.possession)));
  if (years.every((y) => Number.isInteger(y) && y > 2000)) facts.push(`Possession ${span(Math.min(...years), Math.max(...years))}`);

  return facts;
}

/** "See all 9 apartments", "See all 2 villas". */
export function seeAllLabel(c: Category, list: Property[] = properties): string {
  const n = listingsIn(c, list).length;
  const noun = { apartment: "apartment", villa: "villa", plot: "plot", commercial: "commercial space" }[c];
  return `See all ${n} ${noun}${n === 1 ? "" : "s"}`;
}
