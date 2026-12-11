import Link from "next/link";
import type { ImageRef } from "@/lib/types";
import { homeTypes } from "@/content/home";
import { countByType } from "@/content/properties";
import { plural } from "@/lib/format";
import { whatsappHref } from "@/lib/whatsapp";
import { CATEGORY_PAGES, categoryCountLine, homeCategoriesIntro, requirementMessage, type PageCategory } from "@/lib/category";
import { FadeUp, Unmask } from "@/components/motion";
import { ArrowIcon } from "@/components/ui/Button";
import { WhatsAppMark } from "@/components/ui/icons";
import { CategoryArt } from "@/components/properties/ProjectArt";
import { Photo } from "./Photo";
import { Eyebrow, SectionHeading } from "./SectionHeading";

function TypeCard({
  href,
  title,
  count,
  image,
  aspect,
  sizes,
}: {
  href: string;
  title: string;
  count: number;
  image: ImageRef;
  aspect: string;
  sizes: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-sand"
    >
      <Unmask className={`relative rounded-sm ${aspect}`}>
        <Photo image={image} sizes={sizes} zoom />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-olive/70 px-6 py-5 md:px-8 md:py-6">
          <div>
            <p className="font-display text-4xl leading-none text-linen md:text-5xl">{title}</p>
            <p className="mt-2 text-[11px] font-medium tracking-tagline text-champagne uppercase">
              {count > 0 ? plural(count, "project") : "Enquire"}
            </p>
          </div>
          <span className="relative mb-1 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-champagne uppercase after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-champagne after:transition-transform after:duration-700 after:ease-luxe group-hover:after:scale-x-100">
            Browse
            <ArrowIcon />
          </span>
        </div>
      </Unmask>
    </Link>
  );
}

type Beyond = Extract<PageCategory, "plot" | "commercial">;

const BEYOND: { category: Beyond; title: string }[] = [
  { category: "plot", title: "Plots" },
  { category: "commercial", title: "Commercial" },
];

/**
 * "Beyond homes" card: compact, white, a small branded thumbnail. It always
 * opens /plots or /commercial ("Explore plots →"): the listings once they
 * exist, else the requirement page. The line shows the count with listings,
 * else asks for the visitor's requirement, with a small WhatsApp link. The
 * main link covers the card; the WhatsApp link sits above it (never nested).
 * data-track* name the links for GA4; WhatsApp clicks already send
 * whatsapp_click with this placement.
 */
function BeyondCard({ category, title }: { category: Beyond; title: string }) {
  const count = categoryCountLine(category);
  const line = count ?? "Tell us your size, area and budget";
  const explore = category === "plot" ? "Explore plots" : "Explore commercial";
  return (
    <div data-category={category} className="group relative flex h-full items-center gap-5 rounded-sm bg-white p-4 md:gap-6 md:p-5">
      <CategoryArt kind={category} zoom className="size-24 shrink-0 lg:size-[120px]" />
      <div className="min-w-0 flex-1">
        <p className="font-display text-[2rem] leading-none text-olive lg:text-[2.5rem]">
          <Link
            href={CATEGORY_PAGES[category].path}
            aria-label={`${title}: ${count ? `${count}, ` : ""}${explore.toLowerCase()}`}
            data-track={count ? "category-browse" : "category-explore"}
            data-category={category}
            className="after:absolute after:inset-0 after:rounded-sm focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-clay focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-sand"
          >
            {title}
          </Link>
        </p>
        <p className="mt-2 text-[15px] leading-snug text-espresso">{line}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-5">
          <span aria-hidden className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-clay transition-colors duration-500 ease-std group-hover:text-clay-hover">
            {explore}
            <span className="transition-transform duration-500 ease-luxe group-hover:translate-x-0.5">→</span>
          </span>
          {!count && (
            <a
              href={whatsappHref(requirementMessage(category))}
              target="_blank"
              rel="noopener noreferrer"
              data-track="category-whatsapp"
              data-category={category}
              aria-label={`WhatsApp us about ${title.toLowerCase()}`}
              className="relative z-10 inline-flex min-h-11 items-center gap-2 rounded-sm text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-clay uppercase transition-colors duration-500 ease-std hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <WhatsAppMark />
              WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Section 6: asymmetric pair, tall Apartments left, smaller Villas lower
 * right, then the compact "Beyond homes" row (Plots, Commercial).
 */
export function TypeCards() {
  return (
    <section aria-label="Homes, land and spaces to work" className="bg-sand py-24 md:py-36">
      <div className="container-site grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <SectionHeading
            number="02"
            tone="sand"
            eyebrow="Apartments · Villas · Plots · Commercial"
            title={["Homes, land", "and spaces to work."]}
          />
          <FadeUp>
            <p className="mt-8 max-w-[40ch] text-base leading-relaxed text-espresso md:text-[17px]">{homeCategoriesIntro()}</p>
          </FadeUp>
        </div>
        <div className="lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <TypeCard
            href={CATEGORY_PAGES.apartment.path}
            title="Apartments"
            count={countByType("Apartment")}
            image={homeTypes.apartments}
            aspect="aspect-[4/5]"
            sizes="(min-width: 1024px) 58vw, 100vw"
          />
        </div>
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:mt-6">
          <TypeCard
            href={CATEGORY_PAGES.villa.path}
            title="Villas"
            count={countByType("Villa")}
            image={homeTypes.villas}
            aspect="aspect-[3/4]"
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
        </div>
        <div data-track-area="home-categories" className="lg:col-span-12 lg:row-start-3 lg:mt-6">
          <FadeUp>
            <Eyebrow tone="sand">Beyond homes</Eyebrow>
          </FadeUp>
          <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:gap-10">
            {BEYOND.map((b, i) => (
              <FadeUp key={b.category} as="li" delay={0.08 * (i + 1)}>
                <BeyondCard {...b} />
              </FadeUp>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
