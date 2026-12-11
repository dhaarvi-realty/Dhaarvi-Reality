import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Category } from "@/lib/types";
import { hasListings } from "@/lib/category";
import { properties } from "@/content/properties";
import { NextStep } from "@/components/layout/NextStep";
import { ButtonLink } from "@/components/ui/Button";
import { CategoryHero, LISTINGS_ID } from "./CategoryHero";
import { PropertyBrowser, PropertyBrowserFallback } from "./PropertyBrowser";
import { heroImages } from "@/lib/category-hero";

const NEXT_STEP: Record<Category, { title: [string, string]; text: string }> = {
  apartment: { title: ["Looking for", "an apartment?"], text: "Tell us the area, size and budget you have in mind, and our team will shortlist apartments with you." },
  villa: { title: ["Looking for", "a villa?"], text: "Tell us the area, size and budget you have in mind, and our team will shortlist villas with you." },
  plot: { title: ["Looking for", "a plot?"], text: "Tell us the area, plot size and budget you have in mind, and our team will shortlist approved layouts with you." },
  commercial: { title: ["Looking for", "a space?"], text: "Tell us the area, size and budget you have in mind, and our team will shortlist spaces with you." },
};

/**
 * /apartments, /villas, /plots, /commercial: the category hero, then the
 * browser locked to the category (its Type select switches page), then the
 * next step. A 404 while the category has no listings (and absent from the
 * nav and the sitemap). The filters read the URL, so they sit in <Suspense>;
 * the fallback is the category's full, unfiltered grid.
 */
export function CategoryPage({ category }: { category: Category }) {
  if (!hasListings(category)) notFound();
  const photo = heroImages(category).length > 0;
  const next = NEXT_STEP[category];
  return (
    <>
      <CategoryHero category={category} />
      <section id={LISTINGS_ID} aria-labelledby="listings-heading" className={`scroll-mt-24 bg-linen pb-24 md:pb-36 ${photo ? "" : "pt-16 md:pt-20"}`}>
        <h2 id="listings-heading" className="sr-only">
          Listings
        </h2>
        <Suspense fallback={<PropertyBrowserFallback properties={properties} category={category} />}>
          <PropertyBrowser properties={properties} category={category} />
        </Suspense>
      </section>
      <NextStep
        label="Talk to us"
        title={next.title}
        text={next.text}
        actions={
          <ButtonLink href={`/contact?interest=${category}`} arrow>
            Talk to us
          </ButtonLink>
        }
      />
    </>
  );
}
