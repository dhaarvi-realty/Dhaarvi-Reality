import { areas } from "@/content/areas";
import { developerBySlug } from "@/content/developers";
import { clientFacts, developerCount, heroFocus, projectCount } from "@/content/home";
import { imageSizes } from "@/content/image-sizes";
import { coverOf, properties } from "@/content/properties";
import type { ImageRef, Property } from "@/lib/types";

// Data for the homepage hero, computed from content/*.ts so it never needs
// editing by hand: the slides and the stat line.

/** A hero slide: a project's cover plus what the caption says. */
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

const qualifies = (p: Property) => (imageSizes[coverOf(p)?.src ?? ""]?.[0] ?? 0) >= HERO_MIN_WIDTH;

/**
 * Which projects the hero shows, for variety across developers:
 * 1. one project per developer: its first qualifying cover, featured first, then by listing order;
 * 2. remaining slots (up to `max`) filled in the normal order (featured first, then listing order).
 * Qualifying = a real cover at least HERO_MIN_WIDTH wide. The chosen slides are
 * shown in the normal order. A project without a developer counts as its own group.
 */
export function pickHeroProjects(list: Property[], max = HERO_MAX_SLIDES, ok: (p: Property) => boolean = qualifies): Property[] {
  const ordered = [...list].sort(byFeaturedThenOrder).filter(ok);
  const seen = new Set<string>();
  const chosen = new Set<Property>();
  for (const p of ordered) {
    const group = p.developer ?? `project:${p.slug}`;
    if (seen.has(group) || chosen.size >= max) continue;
    seen.add(group);
    chosen.add(p);
  }
  for (const p of ordered) if (chosen.size < max) chosen.add(p);
  return ordered.filter((p) => chosen.has(p));
}

/** Hero slides: see pickHeroProjects. */
export const heroSlides: HeroSlide[] = pickHeroProjects(properties)
  .map(slideOf)
  .filter((s): s is HeroSlide => !!s);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** "5+ years · 80+ client deals · 10 projects · 5 developers": client facts plus counts from the data. One item per entry so lines only break between items. */
export const heroStat: string[] = [
  `${clientFacts.yearsExperience} years`,
  `${clientFacts.clientDeals} client deals`,
  plural(projectCount, "project"),
  plural(developerCount, "developer"),
];
