import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { properties, propertyBySlug, similarProperties } from "@/content/properties";
import { areaBySlug } from "@/content/areas";
import { developerBySlug } from "@/content/developers";
import { placeLine } from "@/lib/format";
import { ProjectArt } from "@/components/properties/ProjectArt";
import { JsonLd } from "@/components/seo/JsonLd";
import { residence } from "@/lib/schema";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { buttonClass, ButtonLink } from "@/components/ui/Button";
import { PinIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { NextStep } from "@/components/layout/NextStep";
import { formatSqft } from "@/lib/format";
import { Gallery } from "@/components/properties/Gallery";
import { enquireHref, InfoCard, propertyWhatsApp } from "@/components/properties/InfoCard";
import { MobileEnquiryBar } from "@/components/properties/MobileEnquiryBar";
import { PropertyCard } from "@/components/properties/PropertyCard";

type Props = { params: Promise<{ slug: string }> };

// Cache Components: dynamicParams isn't available, so unknown slugs are
// handled with notFound() below. Must return at least one slug.
export function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = propertyBySlug(slug);
  if (!p) return { title: "Property not found" };
  return {
    title: p.seo?.title ?? `${p.name}, ${placeLine(p.locality, areaBySlug(p.area)?.name)}`,
    description: p.seo?.description ?? metaDescription(p),
    alternates: { canonical: `/properties/${p.slug}` },
  };
}

/** "3, 4 BHK apartments by Godrej Properties in Gaganpahad, Rajendra Nagar, Hyderabad. Possession 2030. TS RERA P024…. Price on request." */
function metaDescription(p: NonNullable<ReturnType<typeof propertyBySlug>>) {
  const developer = developerBySlug(p.developer)?.name;
  const place = placeLine(p.locality, areaBySlug(p.area)?.name);
  return [
    `${p.name}: ${/apartment|villa/i.test(p.configuration) ? p.configuration : `${p.configuration} ${p.type === "Villa" ? "villas" : "apartments"}`}${
      developer ? ` by ${developer}` : ""
    } in ${place}, Hyderabad.`,
    p.possession && `Possession ${p.possession}.`,
    p.rera.length > 0 && `TS RERA ${p.rera.map((r) => r.number).join(", ")}.`,
    "Price on request from Dhaarvi Realty.",
  ]
    .filter(Boolean)
    .join(" ");
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <FadeUp as="section" className="border-t border-espresso/10 pt-10">
      <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-olive">{title}</h2>
      <div className="mt-5">{children}</div>
    </FadeUp>
  );
}

/** The hero's key-facts bar: only the facts this project has. */
function KeyFacts({ property: p }: { property: NonNullable<ReturnType<typeof propertyBySlug>> }) {
  const facts = [
    { label: "Configuration", value: p.configuration },
    { label: "Size", value: formatSqft(p.areaSqft) },
    { label: "Possession", value: p.possession },
    { label: "TS RERA", value: p.rera.map((r) => r.number).join(" · ") || undefined },
    { label: "Status", value: p.status },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));
  if (facts.length === 0) return null;
  return (
    <FadeUp instant delay={0.3}>
      <dl className="mt-10 grid grid-cols-2 gap-x-6 border-y border-espresso/10 md:mt-12 md:flex md:flex-wrap md:gap-x-12">
        {facts.map((f) => (
          <div key={f.label} className={`min-w-0 py-4 md:py-5 ${f.label === "Configuration" || f.label === "TS RERA" ? "col-span-2 md:col-span-1" : ""}`}>
            <dt className="text-[10px] font-medium tracking-[0.2em] text-taupe uppercase">{f.label}</dt>
            <dd className="mt-1.5 text-sm break-words text-espresso md:text-base">{f.value}</dd>
          </div>
        ))}
      </dl>
    </FadeUp>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-sm border border-dashed border-espresso/20 px-6 py-8 text-base text-taupe">{children}</p>;
}

/**
 * The route's App Shell is shared by every property link, so it can't read
 * `params` (Next's instant-navigation check). The slug is read inside
 * <Suspense>; every slug is prerendered (generateStaticParams), so a direct
 * load gets the full HTML and the fallback only shows briefly on client-side
 * navigation.
 */
export default function PropertyPage({ params }: Props) {
  return (
    <Suspense fallback={<PropertySkeleton />}>
      <PropertyDetail params={params} />
    </Suspense>
  );
}

/** Same outline as the page top (breadcrumb, mosaic, two-line heading), so nothing jumps. */
function PropertySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading property" className="bg-linen pt-6 pb-24 md:pt-8 md:pb-36">
      <div className="container-site">
        <div className="h-4 w-56 rounded-sm bg-sand" />
        <div className="-mx-6 mt-6 aspect-[3/2] bg-sand md:-mx-10 md:mt-8 lg:mx-0 lg:aspect-[2.2/1] lg:rounded-sm" />
        <div className="mt-[3.75rem] md:mt-[4.5rem]">
          <div className="h-3 w-40 rounded-sm bg-sand" />
          <div className="mt-6 h-[clamp(2.5rem,5vw,4.5rem)] w-3/4 rounded-sm bg-sand" />
          <div className="mt-3 h-[clamp(2.5rem,5vw,4.5rem)] w-1/2 rounded-sm bg-sand" />
        </div>
      </div>
    </div>
  );
}

async function PropertyDetail({ params }: Props) {
  const { slug } = await params;
  const p = propertyBySlug(slug);
  if (!p) notFound();

  const area = areaBySlug(p.area);
  const developer = developerBySlug(p.developer);
  const similar = similarProperties(p);
  const images = p.images ?? [];
  const place = placeLine(p.locality, area?.name);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name}, ${p.locality}, ${area?.city ?? "Hyderabad"}`)}`;

  return (
    <>
      <JsonLd data={residence(p)} />
      <article className="bg-linen pt-6 pb-24 md:pt-8 md:pb-36">
        <div className="container-site">
          <Breadcrumbs
            items={[
              { name: "Properties", href: "/properties" },
              { name: p.name, href: `/properties/${p.slug}` },
            ]}
          />

          {/* Hero: mosaic (desktop) / swipeable strip (phones), then name, place, key facts, actions. */}
          <div className="mt-6 md:mt-8">
            {images.length > 0 ? (
              <Gallery images={images} title={p.name} />
            ) : (
              <div className="relative -mx-6 aspect-[3/2] overflow-hidden md:-mx-10 lg:mx-0 lg:aspect-[2.2/1] lg:rounded-sm">
                <ProjectArt property={p} priority />
              </div>
            )}
          </div>

          <header className="mt-10 grid gap-8 md:mt-12 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="min-w-0 lg:col-span-8">
              <FadeUp instant>
                <Eyebrow>{[developer?.name, p.type].filter(Boolean).join(" · ")}</Eyebrow>
              </FadeUp>
              <LineReveal
                instant
                as="h1"
                className="mt-6 font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02] font-normal text-olive"
                lines={[p.name, <em key="accent" className="text-clay italic">{place}</em>]}
              />
            </div>
            {/* Phones and tablets have the same two actions in the fixed bottom bar. */}
            <FadeUp instant delay={0.2} className="hidden flex-wrap gap-3 lg:col-span-4 lg:flex lg:justify-end">
              <ButtonLink href={enquireHref(p)} arrow>
                Enquire
              </ButtonLink>
              <a href={propertyWhatsApp(p)} target="_blank" rel="noopener noreferrer" className={buttonClass("outline")}>
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp
              </a>
            </FadeUp>
          </header>
          <KeyFacts property={p} />

          <div className="mt-14 grid gap-14 md:mt-20 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4 lg:col-start-9 lg:row-start-1">
              <div className="lg:sticky lg:top-28">
                <InfoCard property={p} />
              </div>
            </div>

            <div className="space-y-14 lg:col-span-7 lg:row-start-1">
              <Block title="Overview">
                <p className="max-w-[62ch] text-base leading-relaxed text-espresso md:text-[17px]">{p.overview}</p>
              </Block>

              {p.amenities.length > 0 && (
              <Block title="Amenities">
                  <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {p.amenities.map((a) => (
                      <li key={a} className="flex items-center gap-3 text-base text-espresso">
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                        {a}
                      </li>
                    ))}
                  </ul>
              </Block>
              )}

              <Block title="Location">
                {p.location ? (
                  <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-sand">
                    <iframe
                      title={`Map showing ${p.name}`}
                      src={`https://www.google.com/maps?q=${p.location.lat},${p.location.lng}&z=15&output=embed`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-6 rounded-sm bg-sand px-6 py-7 md:px-8">
                    <p className="flex items-start gap-3 text-base text-espresso">
                      <span className="mt-0.5 shrink-0 text-clay">
                        <PinIcon className="h-5 w-5" />
                      </span>
                      {`${place}, ${area?.city ?? "Hyderabad"}`}
                    </p>
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 border-b border-clay py-1 text-xs font-semibold tracking-[0.18em] text-clay uppercase hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
                    >
                      Search on Google Maps
                    </a>
                  </div>
                )}
              </Block>

              <Block title="Floor plans & brochure">
                {p.floorPlans.length ? (
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {p.floorPlans.map((f) => (
                      <li key={f.src} className="relative aspect-[4/3] overflow-hidden rounded-sm bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element -- plans may be SVG/PDF previews */}
                        <img src={f.src} alt={f.alt} className="h-full w-full object-contain" />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>Floor plans are shared on request.</Empty>
                )}
                <div className="mt-6 flex flex-wrap gap-4">
                  {p.brochure ? (
                    <a href={p.brochure} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-b border-clay py-1 text-xs font-semibold tracking-[0.18em] text-clay uppercase hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay">
                      Download brochure
                    </a>
                  ) : (
                    <ButtonLink href={enquireHref(p)} variant="text" arrow>
                      Request plans and brochure
                    </ButtonLink>
                  )}
                </div>
              </Block>
            </div>
          </div>
        </div>
      </article>

      {similar.length > 0 && (
        <section aria-label="Similar homes" className="bg-sand py-24 md:py-36">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <FadeUp>
                  <Eyebrow>You may also like</Eyebrow>
                </FadeUp>
                <LineReveal
                  className="mt-6 font-display text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.05] font-normal text-olive"
                  lines={["Similar", <em key="accent" className="text-clay italic">homes.</em>]}
                />
              </div>
              <FadeUp>
                <ButtonLink href="/properties" variant="text" arrow>
                  View all properties
                </ButtonLink>
              </FadeUp>
            </div>
            <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {similar.map((s, i) => (
                <FadeUp key={s.slug} as="li" delay={i * 0.08}>
                  <PropertyCard property={s} />
                </FadeUp>
              ))}
            </ul>
          </div>
        </section>
      )}

      <NextStep
        label={`Enquire about ${p.name}`}
        eyebrow="Enquire"
        tone={similar.length > 0 ? "linen" : "sand"}
        title={["Interested in", `${p.name}?`]}
        text="Ask us for prices, floor plans or a site visit."
        actions={
          <>
            <ButtonLink href={enquireHref(p)} arrow>
              Enquire about this home
            </ButtonLink>
            <a href={propertyWhatsApp(p)} target="_blank" rel="noopener noreferrer" className={buttonClass("outline")}>
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
          </>
        }
      />

      <MobileEnquiryBar property={p} />
    </>
  );
}
