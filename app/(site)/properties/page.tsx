import type { Metadata } from "next";
import { PAGES, pageMetadata } from "@/lib/seo";
import { PropertiesView } from "@/components/properties/PropertiesView";

export const metadata: Metadata = pageMetadata(PAGES.properties);

/**
 * /properties?type=apartment (or villa, any spelling) is served by
 * app/(site)/properties-by-type (proxy.ts rewrites it), so its canonical is
 * the category page while this page stays fully prerendered with its
 * metadata in the head.
 */
export default function PropertiesPage() {
  return <PropertiesView />;
}
