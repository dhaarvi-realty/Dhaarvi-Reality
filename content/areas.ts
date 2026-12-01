import type { Area } from "@/lib/types";
import { sample } from "./credits";

// Areas covered: to be supplied by the client (SPEC 8). Images are SAMPLE
// stand-ins and do not show these areas.
export const areas: Area[] = [
  { slug: "area-1", name: "[PLACEHOLDER] Area 1", city: "[PLACEHOLDER]", image: sample("area-1.webp", "Tree-lined residential street (sample photo)"), pitch: "[PLACEHOLDER] One-line pitch for this area." },
  { slug: "area-2", name: "[PLACEHOLDER] Area 2", city: "[PLACEHOLDER]", image: sample("area-2.webp", "Quiet street with houses and trees (sample photo)"), pitch: "[PLACEHOLDER] One-line pitch for this area." },
  { slug: "area-3", name: "[PLACEHOLDER] Area 3", city: "[PLACEHOLDER]", image: sample("area-3.webp", "White residential building with balconies (sample photo)"), pitch: "[PLACEHOLDER] One-line pitch for this area." },
  { slug: "area-4", name: "[PLACEHOLDER] Area 4", city: "[PLACEHOLDER]", image: sample("area-4.webp", "Autumn street lined with trees (sample photo)"), pitch: "[PLACEHOLDER] One-line pitch for this area." },
  { slug: "area-5", name: "[PLACEHOLDER] Area 5", city: "[PLACEHOLDER]", image: sample("area-5.webp", "Tall residential tower against clouds (sample photo)"), pitch: "[PLACEHOLDER] One-line pitch for this area." },
  { slug: "area-6", name: "[PLACEHOLDER] Area 6", city: "[PLACEHOLDER]", image: sample("area-6.webp", "Wide tree-lined avenue (sample photo)"), pitch: "[PLACEHOLDER] One-line pitch for this area." },
];

export const areaBySlug = (slug: string) => areas.find((a) => a.slug === slug);
