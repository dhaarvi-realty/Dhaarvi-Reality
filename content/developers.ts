import type { Developer } from "@/lib/types";

// Developers Dhaarvi works with. Without a logo the name is set as a text
// wordmark. With the developer's permission, add the official file to
// public/partners/<slug>.svg (or .png, transparent background) and e.g.
//   logo: { src: "/partners/prestige-group.svg", width: 240, height: 80 },
//   logoMode: "original", // only if the mark must keep its colours at rest
// See docs/CONTENT.md.
export const developers: Developer[] = [
  { slug: "prestige-group", name: "Prestige Group" },
  { slug: "godrej-properties", name: "Godrej Properties" },
  { slug: "brigade-group", name: "Brigade Group" },
  { slug: "vaishnaoi-group", name: "Vaishnaoi Group" },
  { slug: "sreenivasa-constructions", name: "Sreenivasa Constructions" },
];

export const developerBySlug = (slug: string) => developers.find((d) => d.slug === slug);
