import type { Category } from "@/lib/types";
import { CATEGORY_PAGES, requirementMessage } from "@/lib/category";
import { developerLine, heroFacts, heroImages, seeAllLabel } from "@/lib/category-hero";
import { whatsappHref } from "@/lib/whatsapp";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { WhatsAppMark } from "@/components/ui/icons";
import { HeroSlides } from "./HeroSlides";
import { ScrollLink } from "./ScrollLink";
import { CategoryIllustration } from "./CategoryIllustration";

/** id of the listings section (filter panel + grid) that "See all" scrolls to. */
export const LISTINGS_ID = "listings";

/**
 * Hero of a category page, chosen by the data (lib/category-hero.ts):
 * - photo ("project spotlight"): the category has real covers that fill the
 *   frame within 1.25× (Apartments, Villas; Plots and Commercial later,
 *   automatically). Each slide is a project with its own caption and link
 *   (HeroSlides); over the lower left: eyebrow, headline, the developers,
 *   three facts, "See all <n> …" (to the listings) and a quiet Enquire link.
 * - illustrated: no real photos (Plots, Commercial today). Headline, one
 *   line, Enquire + WhatsApp, and an original line drawing.
 * Location lives only in the filter panel. The header is transparent over
 * both (content/navigation heroRoutes).
 */
export function CategoryHero({ category }: { category: Category }) {
  const images = heroImages(category);
  return images.length > 0 ? <PhotoHero category={category} images={images} /> : <IllustratedHero category={category} />;
}
const HEADING = {
  lg: "font-display font-normal text-[clamp(2.75rem,6vw,5.5rem)] leading-[1] text-linen",
  // Over the spotlight photo: one step smaller, so the block stays low on the gradient.
  md: "font-display font-normal text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02] text-linen",
};

function Headline({ category, size = "lg" }: { category: Category; size?: keyof typeof HEADING }) {
  const page = CATEGORY_PAGES[category];
  return (
    <>
      <FadeUp instant>
        <Eyebrow tone="olive">{page.eyebrow} · Hyderabad</Eyebrow>
      </FadeUp>
      <LineReveal
        instant
        as="h1"
        delay={0.1}
        className={`mt-5 max-w-[16ch] md:mt-6 ${HEADING[size]}`}
        lines={[page.title[0], <em key="accent" className="text-champagne italic">{page.title[1]}</em>]}
      />
    </>
  );
}

function Frame() {
  return <div aria-hidden className="pointer-events-none absolute inset-3 z-20 border border-champagne/50 md:inset-7" />;
}

function PhotoHero({ category, images }: { category: Category; images: ReturnType<typeof heroImages> }) {
  const page = CATEGORY_PAGES[category];
  const devs = developerLine(category);
  const facts = heroFacts(category);
  return (
    <section data-category-hero="photo" className="relative isolate bg-olive pt-24 pb-24 text-linen md:pt-32 md:pb-28">
      <Frame />
      <div className="container-site">
        <Breadcrumbs items={[{ name: page.nav, href: page.path }]} tone="olive" />
        <div className="mt-6 md:mt-8">
          <HeroSlides images={images}>
            <Headline category={category} size="md" />
            <FadeUp instant delay={0.3}>
              {devs && <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-sand md:mt-6">{devs}</p>}
              <ul aria-label="At a glance" className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[11px] font-medium tracking-[0.2em] text-champagne uppercase sm:gap-x-3">
                {facts.map((f, i) => (
                  <li key={f} className="flex items-center gap-3">
                    {/* Dots only where the facts fit on one line, so a wrapped line never starts with one. */}
                    {i > 0 && <span aria-hidden className="hidden sm:inline">·</span>}
                    {f}
                  </li>
                ))}
              </ul>
            </FadeUp>
            <FadeUp instant delay={0.4} className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4 md:mt-8">
              <ScrollLink href={`#${LISTINGS_ID}`} className={buttonClass("onDark")} data-track="category-see-all" data-category={category}>
                {seeAllLabel(category)}
                <span aria-hidden>↓</span>
              </ScrollLink>
              <a
                href={`/contact?interest=${category}`}
                data-track="category-enquire"
                data-category={category}
                className="rounded-sm border-b border-champagne/60 pb-1 text-xs font-semibold tracking-[0.18em] text-champagne uppercase transition-colors duration-500 ease-std hover:border-champagne hover:text-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-4 focus-visible:ring-offset-olive"
              >
                Enquire
              </a>
            </FadeUp>
          </HeroSlides>
        </div>
      </div>
    </section>
  );
}

function IllustratedHero({ category }: { category: Category }) {
  const page = CATEGORY_PAGES[category];
  const kind = category === "commercial" ? "commercial" : "plot";
  return (
    <section data-category-hero="illustrated" className="relative isolate overflow-hidden bg-olive pt-24 pb-16 text-linen md:pt-32 md:pb-24">
      <Frame />
      <div className="container-site">
        <Breadcrumbs items={[{ name: page.nav, href: page.path }]} tone="olive" />
        <div className="mt-8 grid items-center gap-10 md:grid-cols-12 md:gap-10 lg:mt-10">
          <div className="md:order-last md:col-span-6 lg:col-span-5 lg:col-start-8">
            <div className="relative mx-auto aspect-square w-full max-w-[240px] border border-champagne/25 p-4 md:max-w-[360px] md:p-6 lg:max-w-[460px] lg:p-8">
              <CategoryIllustration kind={kind} className="h-full w-full" />
            </div>
          </div>
          <div className="md:col-span-6 lg:col-span-7">
            <Headline category={category} />
            <FadeUp instant delay={0.3}>
              <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-sand md:mt-8 md:text-[17px]">{page.intro}</p>
            </FadeUp>
            <FadeUp instant delay={0.4} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center md:mt-10" >
              <ButtonLink href={`/contact?interest=${category}`} variant="onDark" arrow data-track="category-enquire" data-category={category}>
                Enquire
              </ButtonLink>
              <a
                href={whatsappHref(requirementMessage(category))}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("outlineOnDark")}
                data-track="category-whatsapp"
                data-category={category}
                data-track-area="category-hero"
              >
                <WhatsAppMark />
                WhatsApp us
              </a>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}
