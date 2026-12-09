import type { Developer } from "@/lib/types";

// Developers Dhaarvi works with. Text wordmarks only: add `logo` once the
// developer has given permission to use it.
export const developers: Developer[] = [
  { slug: "prestige-group", name: "Prestige Group" },
  { slug: "godrej-properties", name: "Godrej Properties" },
  { slug: "brigade-group", name: "Brigade Group" },
  { slug: "vaishnaoi-group", name: "Vaishnaoi Group" },
  { slug: "sreenivasa-constructions", name: "Sreenivasa Constructions" },
];

export const developerBySlug = (slug: string) => developers.find((d) => d.slug === slug);
