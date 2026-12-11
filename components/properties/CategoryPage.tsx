import { Suspense } from "react";
import type { Category } from "@/lib/types";
import { hasListings } from "@/lib/category";
import { properties } from "@/content/properties";
import { NextStep } from "@/components/layout/NextStep";
import { ButtonLink } from "@/components/ui/Button";
import { CategoryHero, LISTINGS_ID } from "./CategoryHero";
import { PropertyBrowser, PropertyBrowserFallback } from "./PropertyBrowser";
import { heroImages } from "@/lib/category-hero";
import { CategoryAreas, CategoryGuide, CategoryRequirement } from "./CategoryRequirement";

const NEXT_STEP: Record<"apartment" | "villa", { title: [string, string]; text: string }> = {
  apartment: { title: ["Looking for", "an apartment?"], text: "Tell us the area, size and budget you have in mind, and our team will shortlist apartments with you." },
  villa: { title: ["Looking for", "a villa?"], text: "Tell us the area, size and budget you have in mind, and our team will shortlist villas with you." },
};

/**
 * /apartments, /villas, /plots, /commercial (always live and indexed).
 * Apartments and villas: the category hero, the browser locked to the
 * category (its Type select switches page), then the next step.
 * Plots and commercial (requirement pages): the illustrated hero, the
 * listings only once they exist, "Tell us what you need" (form pre-set to
 * the category + WhatsApp), a short guide and the areas we cover.
 * The filters read the URL, so they sit in <Suspense>; the fallback is the
 * category's full, unfiltered grid.
 */
export function CategoryPage({ category }: { category: Category }) {
  const listed = hasListings(category);
  const photo = heroImages(category).length > 0;
  const listings = listed && (
    <section id={LISTINGS_ID} aria-labelledby="listings-heading" className={`scroll-mt-24 bg-linen pb-24 md:pb-36 ${photo ? "" : "pt-16 md:pt-20"}`}>
      <h2 id="listings-heading" className="sr-only">
        Listings
      </h2>
      <Suspense fallback={<PropertyBrowserFallback properties={properties} category={category} />}>
        <PropertyBrowser properties={properties} category={category} />
      </Suspense>
    </section>
  );

  if (category === "plot" || category === "commercial") {
    return (
      <>
        <CategoryHero category={category} />
        {listings}
        <CategoryRequirement category={category} />
        <CategoryGuide category={category} />
        <CategoryAreas category={category} />
      </>
    );
  }

  const next = NEXT_STEP[category];
  return (
    <>
      <CategoryHero category={category} />
      {listings}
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
