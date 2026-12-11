import type { Metadata } from "next";
import { categoryPageMetadata } from "@/lib/seo";
import { CategoryPage } from "@/components/properties/CategoryPage";

export const metadata: Metadata = categoryPageMetadata("plot");

/** Plots: always live and indexed; a requirement page until listings exist (CategoryPage). */
export default function PlotsPage() {
  return <CategoryPage category="plot" />;
}
