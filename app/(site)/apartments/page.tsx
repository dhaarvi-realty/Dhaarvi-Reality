import type { Metadata } from "next";
import { categoryPageMetadata } from "@/lib/seo";
import { CategoryPage } from "@/components/properties/CategoryPage";

export const metadata: Metadata = categoryPageMetadata("apartment");

/** Apartments: category hero and listings. A 404 until the category has a listing (lib/category.ts). */
export default function ApartmentsPage() {
  return <CategoryPage category="apartment" />;
}
