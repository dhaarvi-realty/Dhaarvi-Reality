import Link from "next/link";
import type { Property } from "@/lib/types";
import { featuredProperties, properties } from "@/content/properties";
import { developerBySlug } from "@/content/developers";
import { areaBySlug } from "@/content/areas";
import { formatPrice, formatSqft, placeLine, possessionYear } from "@/lib/format";
import { FadeUp, Unmask } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import { ProjectCover } from "@/components/properties/ProjectArt";
import { SectionHeading } from "./SectionHeading";

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-baseline justify-between gap-4 py-2 sm:block sm:px-4 sm:py-0 sm:first:pl-0 sm:last:pr-0">
      <dt className="text-[10px] font-medium tracking-[0.2em] text-taupe uppercase">{label}</dt>
      <dd className="text-right text-sm break-words text-espresso sm:mt-1 sm:text-left">{value}</dd>
    </div>
  );
}

function Row({ property, index }: { property: Property; index: number }) {
  const flip = index % 2 === 1;
  const developer = developerBySlug(property.developer);
  const area = areaBySlug(property.area);
  const href = `/properties/${property.slug}`;
  const specs = [
    { label: "Configuration", value: property.configuration },
    { label: "Size", value: formatSqft(property.areaSqft) },
    { label: "Possession", value: possessionYear(property.possession) },
  ].filter((s): s is { label: string; value: string } => !!s.value);

  return (
    <li className="grid lg:grid-cols-12">
      {/* Photo: 7 columns, sides alternate */}
      <div className={`lg:row-start-1 lg:col-span-7 ${flip ? "lg:col-start-6" : "lg:col-start-1"}`}>
        <Link href={href} tabIndex={-1} aria-hidden className="group block">
          <Unmask className="relative aspect-[3/2] rounded-sm">
            <ProjectCover
              property={property}
              sizes="(min-width: 1024px) 58vw, 100vw"
              zoom
              place="top"
              align={flip ? "end" : "start"}
              // The info card covers the photo's lower edge on mobile and one
              // lower corner on desktop, so the label sits clear of it.
              // Top-left on mobile: these covers keep sky there, and top-right sat on tower tops.
              labelClass={`top-3 left-3 lg:top-auto lg:bottom-3 ${flip ? "lg:left-auto lg:right-3" : ""}`}
            />
          </Unmask>
        </Link>
      </div>

      {/* Info card: overlaps the photo by one column on desktop, by 48px on mobile
          (a 3:2 photo is at least ~180px tall, so 48px stays under a third). */}
      <div
        className={`relative z-10 -mt-12 mx-4 sm:mx-10 lg:row-start-1 lg:mx-0 lg:mt-28 lg:col-span-6 lg:self-start ${
          flip ? "lg:col-start-1" : "lg:col-start-7"
        }`}
      >
        <FadeUp delay={0.15} className="relative overflow-hidden rounded-sm bg-white p-7 shadow-raised md:p-10 lg:p-12">
          <span
            aria-hidden
            data-number={String(index + 1).padStart(2, "0")}
            className="pointer-events-none absolute -top-4 right-6 font-display text-[7rem] leading-none text-sand select-none before:content-[attr(data-number)] md:text-[9rem]"
          />
          <div className="relative">
            <div className="flex flex-wrap gap-2">
              {developer && (
                <span className="rounded-sm bg-sage-tint px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">
                  {developer.name}
                </span>
              )}
              <span className="rounded-sm bg-linen px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">
                {property.type}
              </span>
            </div>
            <h3 className="mt-6 font-display text-3xl leading-tight text-olive md:text-4xl">
              <Link
                href={href}
                className="rounded-sm transition-colors duration-500 hover:text-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
              >
                {property.name}
              </Link>
            </h3>
            <p className="mt-3 flex items-center gap-2 text-sm text-taupe">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sage" />
              {placeLine(property.locality, area?.name)}
            </p>
            <dl
              className={`mt-7 grid border-y border-espresso/10 py-2 sm:divide-x sm:divide-espresso/10 sm:py-4 ${
                specs.length === 3 ? "sm:grid-cols-3" : specs.length === 2 ? "sm:grid-cols-2" : ""
              }`}
            >
              {specs.map((s) => (
                <Spec key={s.label} label={s.label} value={s.value} />
              ))}
            </dl>
            <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
              <p className="font-display text-2xl text-olive">{formatPrice(property.priceMin, property.priceMax)}</p>
              <ButtonLink href={href} variant="text" arrow aria-label={`View details: ${property.name}`}>
                View details
              </ButtonLink>
            </div>
          </div>
        </FadeUp>
      </div>
    </li>
  );
}

/** Section 7: four alternating 7/5 rows with overlapping info cards. */
export function Featured() {
  return (
    <section aria-label="Featured residences" className="bg-linen py-24 md:py-36">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeading number="03" eyebrow="Featured residences" title={["A private collection", "of landmarks."]} />
          </div>
          <FadeUp className="lg:col-span-4 lg:col-start-9 lg:pb-3">
            <p className="text-base leading-relaxed text-taupe">
              {`A selection from the ${properties.length} projects we represent across Hyderabad. Prices are shared on request.`}
            </p>
            <ButtonLink href="/properties" variant="text" arrow className="mt-6">
              View all properties
            </ButtonLink>
          </FadeUp>
        </div>

        {featuredProperties.length > 0 ? (
          <ol className="mt-20 space-y-24 md:mt-28 lg:space-y-36">
            {featuredProperties.map((p, i) => (
              <Row key={p.slug} property={p} index={i} />
            ))}
          </ol>
        ) : (
          <FadeUp className="mt-20 rounded-sm border border-dashed border-espresso/20 px-8 py-20 text-center">
            <p className="font-display text-3xl text-olive">New residences are being added.</p>
            <p className="mt-3 text-taupe">Tell us what you&apos;re looking for and we&apos;ll share options first.</p>
            <ButtonLink href="#enquiry" className="mt-8">
              Enquire
            </ButtonLink>
          </FadeUp>
        )}
      </div>
    </section>
  );
}
