import type { Metadata } from "next";
import { categoryPageMetadata } from "@/lib/seo";
import { CategoryPage } from "@/components/properties/CategoryPage";

export const metadata: Metadata = categoryPageMetadata("commercial");

/** Commercial spaces: always live and indexed; a requirement page until listings exist (CategoryPage). */
export default function CommercialPage() {
  return <CategoryPage category="commercial" />;
}
