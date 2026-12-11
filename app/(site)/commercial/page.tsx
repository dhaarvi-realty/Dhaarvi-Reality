import type { Metadata } from "next";
import { categoryPageMetadata } from "@/lib/seo";
import { CategoryListings } from "@/components/properties/CategoryListings";

export const metadata: Metadata = categoryPageMetadata("commercial");

/** Commercial spaces for rent. A 404 until a real commercial listing exists (lib/category.ts). */
export default function CommercialPage() {
  return <CategoryListings category="commercial" />;
}
