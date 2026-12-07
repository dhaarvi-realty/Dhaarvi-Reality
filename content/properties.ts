import type { ImageRef, Property, PropertyType } from "@/lib/types";
import { sample } from "./credits";

// PLACEHOLDER listings so the layouts can be reviewed. No names, prices,
// sizes, dates, RERA numbers or locations are real, and none are guessed:
// anything unknown is [PLACEHOLDER] or left empty. Images are SAMPLE
// stand-ins (see content/credits.ts) and show no Dhaarvi listing. Real
// listings replace all of it (SPEC 8).

const photos = {
  f1: sample("featured-1.webp", "Apartment building with glass balconies at dusk (sample photo)"),
  f2: sample("featured-2.webp", "Contemporary two-storey villa at twilight (sample photo)"),
  f3: sample("featured-3.webp", "White apartment tower with stacked balconies (sample photo)"),
  f4: sample("featured-4.webp", "Bright open-plan living room and kitchen (sample photo)"),
  apartments: sample("type-apartments.webp", "Modern apartment building with timber balconies (sample photo)"),
  villas: sample("type-villas.webp", "White villa beside a swimming pool (sample photo)"),
  interior: sample("enquiry-interior.webp", "Calm living room with leather lounge chairs (sample photo)"),
};

function placeholder(
  i: number,
  type: PropertyType,
  area: string,
  developer: string,
  cover: ImageRef,
  more: ImageRef[],
): Property {
  return {
    slug: `placeholder-residence-${i}`,
    name: `[PLACEHOLDER] Residence ${String(i).padStart(2, "0")}`,
    type,
    developer,
    area,
    // priceMin / priceMax, bedrooms, bathrooms, areaSqft, status, reraNumber,
    // location and brochure are left empty on purpose: unknown until supplied.
    configuration: "[PLACEHOLDER] BHK",
    possession: "[PLACEHOLDER]",
    featured: true,
    order: i,
    coverImage: cover,
    gallery: [cover, ...more],
    floorPlans: [],
    overview: "[PLACEHOLDER] Two or three sentences describing this residence, supplied by the developer or the client.",
    amenities: [],
  };
}

export const properties: Property[] = [
  placeholder(1, "Apartment", "area-1", "developer-1", photos.f1, [photos.interior, photos.apartments]),
  placeholder(2, "Villa", "area-3", "developer-2", photos.f2, [photos.villas, photos.f4]),
  placeholder(3, "Apartment", "area-5", "developer-3", photos.f3, [photos.apartments, photos.interior]),
  placeholder(4, "Villa", "area-2", "developer-1", photos.f4, [photos.villas, photos.interior]),
];

export const featuredProperties = properties
  .filter((p) => p.featured)
  .sort((a, b) => a.order - b.order)
  .slice(0, 4);

export const propertyBySlug = (slug: string) => properties.find((p) => p.slug === slug);

/** Same type or same area, up to 3, never the property itself. Same-area matches first. */
export function similarProperties(p: Property, limit = 3): Property[] {
  return properties
    .filter((o) => o.slug !== p.slug && (o.type === p.type || o.area === p.area))
    .sort((a, b) => Number(b.area === p.area) - Number(a.area === p.area) || a.order - b.order)
    .slice(0, limit);
}

export const countByType = (type: PropertyType) => properties.filter((p) => p.type === type).length;
export const countByArea = (slug: string) => properties.filter((p) => p.area === slug).length;
