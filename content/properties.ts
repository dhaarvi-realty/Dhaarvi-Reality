import type { Property, PropertyType } from "@/lib/types";
import { sample } from "./credits";

// PLACEHOLDER listings so the homepage layout can be reviewed. No names,
// prices, sizes or dates are real; images are SAMPLE stand-ins. Phase 3 adds
// fuller sample data; real listings replace all of it (SPEC 8).

function placeholder(
  i: number,
  type: PropertyType,
  area: string,
  developer: string,
  image: string,
  alt: string,
): Property {
  return {
    slug: `placeholder-residence-${i}`,
    name: `[PLACEHOLDER] Residence ${String(i).padStart(2, "0")}`,
    type,
    developer,
    area,
    configuration: "[PLACEHOLDER] BHK",
    possession: "[PLACEHOLDER]",
    featured: true,
    order: i,
    coverImage: sample(image, alt),
    gallery: [],
    floorPlans: [],
    overview: "[PLACEHOLDER]",
    amenities: [],
  };
}

export const properties: Property[] = [
  placeholder(1, "Apartment", "area-1", "developer-1", "featured-1.webp", "Apartment building with glass balconies at dusk (sample photo)"),
  placeholder(2, "Villa", "area-3", "developer-2", "featured-2.webp", "Contemporary two-storey villa at twilight (sample photo)"),
  placeholder(3, "Apartment", "area-5", "developer-3", "featured-3.webp", "White apartment tower with stacked balconies (sample photo)"),
  placeholder(4, "Villa", "area-2", "developer-1", "featured-4.webp", "Bright open-plan living room and kitchen (sample photo)"),
];

export const featuredProperties = properties
  .filter((p) => p.featured)
  .sort((a, b) => a.order - b.order)
  .slice(0, 4);

export const countByType = (type: PropertyType) => properties.filter((p) => p.type === type).length;
export const countByArea = (slug: string) => properties.filter((p) => p.area === slug).length;
