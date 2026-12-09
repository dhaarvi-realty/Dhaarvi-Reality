import type { Metadata } from "next";
import { Suspense } from "react";
import { properties } from "@/content/properties";
import { areas } from "@/content/areas";
import { PageHeader } from "@/components/layout/PageHeader";
import { PropertyBrowser, PropertyBrowserFallback } from "@/components/properties/PropertyBrowser";

export const metadata: Metadata = {
  title: "Properties",
  alternates: { canonical: "/properties" },
  description: "Apartments and villas by Prestige, Godrej, Brigade, Vaishnaoi and Sreenivasa in Rajendra Nagar, Kokapet, Mamidipally, Kollur and Kukatpally, Hyderabad.",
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
        intro={`${properties.length} projects from Prestige, Godrej, Brigade, Vaishnaoi and Sreenivasa across ${areas.length} Hyderabad areas. Prices on request.`}
        className="pb-28 md:pb-40"
      />
      <section aria-labelledby="listings-heading" className="bg-linen pb-24 md:pb-36">
        <h2 id="listings-heading" className="sr-only">
          Listings
        </h2>
        <Suspense fallback={<PropertyBrowserFallback properties={properties} />}>
          <PropertyBrowser properties={properties} />
        </Suspense>
      </section>
    </>
  );
}
