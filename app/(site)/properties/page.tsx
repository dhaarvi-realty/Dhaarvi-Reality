import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { coverOf, properties } from "@/content/properties";
import { areas } from "@/content/areas";
import { developerCount, projectCount } from "@/content/home";
import { plural } from "@/lib/format";
import { PageHero } from "@/components/layout/PageHero";
import { NextStep } from "@/components/layout/NextStep";
import { ButtonLink } from "@/components/ui/Button";
import { PropertyBrowser, PropertyBrowserFallback } from "@/components/properties/PropertyBrowser";

export const metadata: Metadata = {
  title: "Properties",
  alternates: { canonical: "/properties" },
  description: "Apartments and villas by Prestige, Godrej, Brigade, Vaishnaoi and Sreenivasa in Rajendra Nagar, Kokapet, Mamidipally, Kollur and Kukatpally, Hyderabad.",
};

/** Up to 5 project covers for the hero strip: featured first, then by order. */
const thumbs = [...properties]
  .filter((p) => coverOf(p))
  .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.order - b.order)
  .slice(0, 5)
  .map((p) => coverOf(p)!);

/**
 * Browse page. Compact olive band (count computed from the data, a decorative
 * strip of project covers), then the filter panel overlapping its bottom
 * edge like the home search bar. The filters read the URL, which is
 * request-time data under Cache Components, so they sit inside <Suspense>;
 * the fallback is the full, unfiltered grid, which the static HTML contains.
 */
export default function PropertiesPage() {
  return (
    <>
      <PageHero
        crumbs={[{ name: "Properties", href: "/properties" }]}
        eyebrow="Properties"
        title={["Residences", "across Hyderabad."]}
        size="md"
        className="pb-24! md:pb-28!"
      >
        <div className="mt-6 flex flex-col gap-6 md:mt-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="text-[11px] font-medium tracking-tagline text-champagne uppercase">
            {[plural(projectCount, "project"), plural(developerCount, "developer"), plural(areas.length, "area")].join(" · ")} · Prices on request
          </p>
          {/* Decorative: the same projects are listed, with names, just below. */}
          <div aria-hidden className="flex gap-2 md:gap-3">
            {thumbs.map((img) => (
              <div key={img.src} className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-sm ring-1 ring-champagne/30 sm:w-20 md:w-24">
                <Image src={img.src} alt="" fill sizes="128px" loading="lazy" className="object-cover" style={{ objectPosition: img.position ?? "center" }} />
              </div>
            ))}
          </div>
        </div>
      </PageHero>
      <section aria-labelledby="listings-heading" className="bg-linen pb-24 md:pb-36">
        <h2 id="listings-heading" className="sr-only">
          Listings
        </h2>
        <Suspense fallback={<PropertyBrowserFallback properties={properties} />}>
          <PropertyBrowser properties={properties} />
        </Suspense>
      </section>
      <NextStep
        label="Talk to us"
        title={["Not sure", "where to start?"]}
        text="Tell us your budget and the areas you like, and we'll shortlist projects with you."
        actions={
          <>
            <ButtonLink href="/contact" arrow>
              Talk to us
            </ButtonLink>
          </>
        }
      />
    </>
  );
}
