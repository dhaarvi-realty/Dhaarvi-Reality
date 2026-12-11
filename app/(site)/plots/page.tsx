import type { Metadata } from "next";
import { categoryPageMetadata } from "@/lib/seo";
import { CategoryListings } from "@/components/properties/CategoryListings";

export const metadata: Metadata = categoryPageMetadata("plot");

/** Plots for sale. A 404 until a real plot listing exists (lib/category.ts). */
export default function PlotsPage() {
  return <CategoryListings category="plot" />;
}
