import type { Metadata } from "next";
import { Suspense } from "react";
import { properties } from "@/content/properties";
import { PageHeader } from "@/components/layout/PageHeader";
import { PropertyBrowser, PropertyBrowserFallback } from "@/components/properties/PropertyBrowser";

export const metadata: Metadata = {
  title: "Properties",
  description: "Apartments and villas from leading developers, curated by Dhaarvi Realty. Filter by type, area and developer.",
};

/**
 * Browse page. The filters read the URL, which is request-time data under
 * Cache Components, so they sit inside <Suspense>. The fallback is the full,
 * unfiltered grid, which is what the static HTML contains.
 */
export default function PropertiesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Properties"
        title={["Browse", "residences."]}
        intro="[PLACEHOLDER] One line introducing the residences Dhaarvi represents."
        className="pb-28 md:pb-40"
      />
      <section aria-label="Listings" className="bg-linen pb-24 md:pb-36">
        <Suspense fallback={<PropertyBrowserFallback properties={properties} />}>
          <PropertyBrowser properties={properties} />
        </Suspense>
      </section>
    </>
  );
}
