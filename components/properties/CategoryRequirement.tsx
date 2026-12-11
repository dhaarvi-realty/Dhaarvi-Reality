import { areas } from "@/content/areas";
import { commercialGuide, plotGuide } from "@/content/category-guides";
import { CATEGORY_PAGES, categoryAreaHref, hasListings, requirementMessage } from "@/lib/category";
import { whatsappHref } from "@/lib/whatsapp";
import { FadeUp } from "@/components/motion";
import { Eyebrow, SectionHeading } from "@/components/home/SectionHeading";
import { EnquiryForm } from "@/components/home/EnquiryForm";
import { buttonClass } from "@/components/ui/Button";
import { WhatsAppMark } from "@/components/ui/icons";

type Kind = "plot" | "commercial";

/** id of "Tell us what you need" (the hero's Enquire scrolls here). */
export const REQUIREMENT_ID = "requirement";

const NOUN: Record<Kind, string> = { plot: "plots", commercial: "spaces" };

/**
 * "Tell us what you need": the enquiry form with the category pre-selected,
 * beside a short line and a WhatsApp button. Until the category has listings
 * the line says they are coming soon.
 */
export function CategoryRequirement({ category }: { category: Kind }) {
  const listed = hasListings(category);
  return (
    <section id={REQUIREMENT_ID} aria-label="Tell us what you need" className="scroll-mt-24 bg-sand py-20 md:py-28">
      <div className="container-site grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className="lg:col-span-5">
          <SectionHeading tone="sand" eyebrow="Your requirement" title={["Tell us", "what you need."]} />
          <FadeUp>
            <p className="mt-6 max-w-[42ch] text-base leading-relaxed text-espresso md:mt-8 md:text-[17px]">
              {listed ? "" : "Listings coming soon. "}Tell us your size, area and budget and our team will shortlist {listed ? NOUN[category] : "options"}.
            </p>
            <a
              href={whatsappHref(requirementMessage(category))}
              target="_blank"
              rel="noopener noreferrer"
              data-track="category-whatsapp"
              data-category={category}
              data-track-area="category-requirement"
              className={buttonClass("outline", "mt-8")}
            >
              <WhatsAppMark />
              WhatsApp our team
            </a>
          </FadeUp>
        </div>
        <FadeUp className="rounded-sm bg-white p-5 sm:p-7 md:p-10 lg:col-span-7 lg:p-12">
          <EnquiryForm interest={category} placement={`category-${category}`} />
        </FadeUp>
      </div>
    </section>
  );
}

/** The short factual guide (content/category-guides.ts, CLIENT REVIEW). */
export function CategoryGuide({ category }: { category: Kind }) {
  const guide = category === "plot" ? plotGuide : commercialGuide;
  return (
    <section aria-label={guide.title.join(" ")} className="bg-linen py-20 md:py-28">
      <div className="container-site grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <SectionHeading eyebrow="Guide" title={guide.title} />
          <FadeUp>
            <p className="mt-6 max-w-[40ch] text-base leading-relaxed text-espresso md:text-[17px]">{guide.intro}</p>
          </FadeUp>
        </div>
        <ol className={`grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2 lg:col-span-7 lg:col-start-6 ${guide.points.length < 4 ? "md:grid-cols-1" : ""}`}>
          {guide.points.map((pt, i) => (
            <FadeUp key={pt.title} as="li" delay={0.04 * i} className="border-t border-espresso/10 pt-5">
              <h3 className="flex gap-3 text-base leading-snug font-medium text-espresso md:text-[17px]">
                <span aria-hidden className="font-display text-xl leading-none text-clay">
                  {i + 1}
                </span>
                {pt.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-taupe">{pt.text}</p>
            </FadeUp>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** "Areas we cover": each area links to the category there, else to every project we represent there. */
export function CategoryAreas({ category }: { category: Kind }) {
  const listed = hasListings(category);
  return (
    <section aria-labelledby="areas-we-cover" className="bg-sand py-16 md:py-20">
      <div className="container-site">
        <FadeUp>
          <Eyebrow tone="sand">
            <span id="areas-we-cover">Areas we cover</span>
          </Eyebrow>
          <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-taupe">
            {listed
              ? `${CATEGORY_PAGES[category].nav} in each area we cover.`
              : "Our team covers these Hyderabad areas. Each link shows the projects we represent there today."}
          </p>
        </FadeUp>
        <ul className="mt-6 flex flex-wrap gap-3">
          {areas.map((a) => (
            <li key={a.slug}>
              <a
                href={categoryAreaHref(category, a.slug)}
                data-track="category-area"
                data-category={category}
                className="inline-flex min-h-11 items-center rounded-sm bg-white px-4 text-sm text-espresso ring-1 ring-espresso/10 transition-colors duration-500 ease-std hover:text-clay hover:ring-clay/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
              >
                {a.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
