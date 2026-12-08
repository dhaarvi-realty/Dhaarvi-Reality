import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { properties, propertyBySlug, similarProperties } from "@/content/properties";
import { areaBySlug } from "@/content/areas";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { PinIcon } from "@/components/ui/icons";
import { Gallery } from "@/components/properties/Gallery";
import { enquireHref, InfoCard } from "@/components/properties/InfoCard";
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
  const area = areaBySlug(p.area);
  return {
    title: p.seo?.title ?? p.name,
    description: p.seo?.description ?? `${p.type} in ${area?.name ?? "[PLACEHOLDER] Area"}. ${p.configuration}. Enquire with Dhaarvi Realty.`,
    alternates: { canonical: `/properties/${p.slug}` },
  };
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <FadeUp as="section" className="border-t border-espresso/10 pt-10">
      <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-olive">{title}</h2>
      <div className="mt-5">{children}</div>
    </FadeUp>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-sm border border-dashed border-espresso/20 px-6 py-8 text-base text-taupe">{children}</p>;
}

export default async function PropertyPage({ params }: Props) {
  const { slug } = await params;
  const p = propertyBySlug(slug);
  if (!p) notFound();

  const area = areaBySlug(p.area);
  const similar = similarProperties(p);
  const gallery = p.gallery.length ? p.gallery : [p.coverImage];

  return (
    <>
      <article className="bg-linen pt-8 pb-24 md:pt-12 md:pb-36">
        <div className="container-site">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-tagline text-taupe uppercase">
              <li>
                <Link href="/" className="rounded-sm hover:text-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href="/properties" className="rounded-sm hover:text-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay">
                  Properties
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="truncate text-espresso">
                {p.name}
              </li>
            </ol>
          </nav>

          <div className="mt-10 md:mt-14">
            <FadeUp>
              <Eyebrow>{`${p.type} · ${area?.name ?? "[PLACEHOLDER] Area"}`}</Eyebrow>
            </FadeUp>
            <LineReveal
              as="h1"
              className="mt-6 font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02] font-normal text-olive"
              lines={[p.name, <em key="accent" className="text-clay italic">{area?.city && !area.city.includes("[PLACEHOLDER]") ? area.city : area?.name ?? "[PLACEHOLDER]"}</em>]}
            />
          </div>

          <div className="mt-10 md:mt-14">
            <Gallery images={gallery} title={p.name} />
          </div>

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

              <Block title="Amenities">
                {p.amenities.length ? (
                  <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {p.amenities.map((a) => (
                      <li key={a} className="flex items-center gap-3 text-base text-espresso">
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                        {a}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>The amenities list will be added with the developer&apos;s details.</Empty>
                )}
              </Block>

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
                  <div className="grid aspect-[16/10] place-items-center rounded-sm bg-sand px-6 text-center">
                    <div>
                      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full text-clay ring-1 ring-clay/40">
                        <PinIcon className="h-5 w-5" />
                      </span>
                      <p className="mt-4 font-display text-2xl text-olive">Map coming soon</p>
                      <p className="mt-2 text-sm text-taupe">{area?.name ?? "[PLACEHOLDER] Area"}</p>
                    </div>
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

      <MobileEnquiryBar property={p} />
    </>
  );
}
