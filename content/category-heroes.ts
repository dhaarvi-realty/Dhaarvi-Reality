import type { Category } from "@/lib/types";

/**
 * Optional: name the photo-hero images of a category explicitly (paths as in
 * content/properties.ts, e.g. "/projects/vaishnaoi-southwoods/1.webp"). Each
 * must belong to a listing of that category and pass the 1.25× stretch rule
 * (lib/category-hero.ts drops any that don't). Leave a category out to let
 * it pick automatically: the covers of its own listings, featured first.
 *
 * Villas: none named. The Prestige City has no render of its villas alone
 * (its villa rows only appear in aerials dominated by the towers), and
 * Southwoods 2 is the clubhouse and 3 too short for the hero, so the Villas
 * hero shows the one Southwoods cover.
 */
export const categoryHeroImages: Partial<Record<Category, string[]>> = {};
