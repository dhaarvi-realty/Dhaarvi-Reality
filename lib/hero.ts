import { areas } from "@/content/areas";
import { developerBySlug } from "@/content/developers";
import { heroFocus } from "@/content/home";
import { imageSizes } from "@/content/image-sizes";
import { coverOf, properties } from "@/content/properties";
import type { ImageRef, Property } from "@/lib/types";

// Data for the homepage hero, computed from content/*.ts so it never needs
// editing by hand: the slides, the area leads and the stat line.

/** A hero slide or arch image: a project's cover plus what the caption says. */
export type HeroSlide = {
  slug: string;
  name: string;
  developer: string;
  area: string;
  image: ImageRef;
  /** Source width / height, for `sizes` on cropped (object-fit: cover) boxes. */
  aspect: number;
  /** object-position on portrait screens (tall crop) and landscape screens. */
  focus: { portrait: string; landscape: string };
};

/** Only covers at least this wide fill a full-width hero without upscaling on a 1440px screen. */
export const HERO_MIN_WIDTH = 1600;
export const HERO_MAX_SLIDES = 6;

const byFeaturedThenOrder = (a: Property, b: Property) => Number(b.featured) - Number(a.featured) || a.order - b.order;

function slideOf(p: Property): HeroSlide | undefined {
  const image = coverOf(p);
  const size = image && imageSizes[image.src];
  if (!image || !size) return undefined;
  const focus = heroFocus[p.slug];
  return {
    slug: p.slug,
    name: p.name,
    developer: developerBySlug(p.developer)?.name ?? "",
    area: areas.find((a) => a.slug === p.area)?.name ?? "",
    image,
    aspect: size[0] / size[1],
    focus: { portrait: focus?.portrait ?? "50% 50%", landscape: focus?.landscape ?? "50% 40%" },
  };
}

/** Variant A: projects with a real cover at least HERO_MIN_WIDTH wide, featured first, then by order. */
export const heroSlides: HeroSlide[] = [...properties]
  .sort(byFeaturedThenOrder)
  .filter((p) => (imageSizes[coverOf(p)?.src ?? ""]?.[0] ?? 0) >= HERO_MIN_WIDTH)
  .map(slideOf)
  .filter((s): s is HeroSlide => !!s)
  .slice(0, HERO_MAX_SLIDES);

/** Variant B: each area with its project count and lead project (featured first, then order, with a cover). */
export const heroAreas = areas
  .map((a) => {
    const inArea = properties.filter((p) => p.area === a.slug);
    const lead = [...inArea].sort(byFeaturedThenOrder).map(slideOf).find(Boolean);
    return { slug: a.slug, name: a.name, count: inArea.length, lead };
  })
  .filter((a): a is { slug: string; name: string; count: number; lead: HeroSlide } => a.count > 0 && !!a.lead);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** "10 projects · 5 developers · 5 Hyderabad locations", counted from the data. */
export const heroStat = [
  plural(properties.length, "project"),
  plural(new Set(properties.map((p) => p.developer)).size, "developer"),
  plural(new Set(properties.map((p) => p.area)).size, "Hyderabad location"),
].join(" · ");

