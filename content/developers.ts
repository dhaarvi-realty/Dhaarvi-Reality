import type { Developer } from "@/lib/types";

// Partner developers. Names and logos only with the client's confirmation and
// the developer's permission (SPEC 8). Placeholders until then.
export const developers: Developer[] = Array.from({ length: 6 }, (_, i) => ({
  slug: `developer-${i + 1}`,
  name: `[PLACEHOLDER] Developer ${i + 1}`,
  story: "[PLACEHOLDER]",
}));

export const developerBySlug = (slug: string) => developers.find((d) => d.slug === slug);
