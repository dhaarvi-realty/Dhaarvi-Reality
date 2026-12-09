import type { Area } from "@/lib/types";

// Areas Dhaarvi covers in Hyderabad. Listing counts are computed from
// content/properties.ts. `aliases` feed search: add any locality or landmark
// people might type for an area (lower or mixed case is fine).
export const areas: Area[] = [
  { slug: "rajendra-nagar", name: "Rajendra Nagar", city: "Hyderabad", aliases: ["Budvel", "Gaganpahad"] },
  { slug: "kokapet", name: "Kokapet", city: "Hyderabad", aliases: ["Neopolis"] },
  { slug: "mamidipally", name: "Mamidipally – RGIA Road", city: "Hyderabad", aliases: ["Shamshabad", "RGIA", "Airport"] },
  { slug: "kollur", name: "Kollur", city: "Hyderabad", aliases: ["Tellapur", "Velimela"] },
  { slug: "kukatpally", name: "Kukatpally", city: "Hyderabad", aliases: ["KPHB"] },
];

export const areaBySlug = (slug: string) => areas.find((a) => a.slug === slug);
