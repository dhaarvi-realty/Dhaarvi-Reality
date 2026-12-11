import { notFound } from "next/navigation";
import { CATEGORY_PAGES, listingsIn, type PageCategory } from "@/lib/category";
import { plural } from "@/lib/format";
import { PageHero } from "@/components/layout/PageHero";
import { NextStep } from "@/components/layout/NextStep";
import { FadeUp } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import { PropertyCard } from "./PropertyCard";

/**
 * /plots and /commercial: the compact olive band (as /properties), then the
 * category's cards. With no listings the route is a 404 (and it's absent
 * from the nav and the sitemap): nothing shows until a real listing exists.
 */
export function CategoryListings({ category }: { category: PageCategory }) {
  const page = CATEGORY_PAGES[category];
  const items = listingsIn(category).sort((a, b) => a.order - b.order);
  if (items.length === 0) notFound();
  const crumbs = [{ name: page.nav, href: page.path }];
  const noun = category === "plot" ? plural(items.length, "layout") : plural(items.length, "space");

  return (
    <>
      <PageHero crumbs={crumbs} eyebrow={page.eyebrow} title={[page.title[0], page.title[1]]} size="md" intro={page.intro}>
        <p className="mt-6 text-[11px] font-medium tracking-tagline text-champagne uppercase md:mt-8">{noun} · Hyderabad</p>
      </PageHero>
      <section aria-label={page.nav} className="bg-linen py-16 md:py-24">
        <ul className="container-site grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {items.map((p, i) => (
            <FadeUp key={p.slug} as="li" delay={(i % 3) * 0.08}>
              <PropertyCard property={p} />
            </FadeUp>
          ))}
        </ul>
      </section>
      <NextStep
        label="Talk to us"
        title={category === "plot" ? ["Looking for", "a plot?"] : ["Looking for", "a space?"]}
        text={
          category === "plot"
            ? "Tell us the area, plot size and budget you have in mind, and we'll shortlist approved layouts with you."
            : "Tell us the area, size and budget you have in mind, and we'll shortlist spaces with you."
        }
        actions={
          <ButtonLink href="/contact" arrow>
            Talk to us
          </ButtonLink>
        }
      />
    </>
  );
}
