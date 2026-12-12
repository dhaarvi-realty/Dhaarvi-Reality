import Link from "next/link";
import { founder, showFounderOnHome, stats, story } from "@/content/home";
import { FadeUp, GoldRule, Stagger, Unmask } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import { PullQuote } from "@/components/ui/PullQuote";
import type { Testimonial } from "@/lib/types";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";

/**
 * Section 5, "Our story". Home: brand-led company story, stats, and a quiet
 * founder line (content/home.ts `showFounderOnHome`). About (`founderBlock`):
 * magazine spread, the founder's portrait over a sand block that bleeds off
 * the left edge, the founder story beside it. Both end with the stats row.
 */
export function IntroFounder({
  numbered = true,
  aboutLink = true,
  founderBlock = false,
  showStats = true,
  quote = null,
}: {
  numbered?: boolean;
  aboutLink?: boolean;
  /** About: portrait, name, title and the founder story. */
  founderBlock?: boolean;
  /** False on About, where the stats sit on the hero render. */
  showStats?: boolean;
  /** About: one approved customer quote under the founder story. */
  quote?: Testimonial | null;
}) {
  if (!founderBlock || !founder?.photo) return <StoryOnly numbered={numbered} aboutLink={aboutLink} founderLine={!founderBlock && showFounderOnHome} />;
  return (
    <section aria-label="Our story" className="isolate overflow-hidden bg-linen py-24 md:py-36">
      <div className="container-site grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Portrait */}
        <div className="order-2 lg:order-1 lg:col-span-5">
          {/* The sand block is sized by the portrait (not the column), so it ends
              just under the photo however long the story is; it bleeds off the left edge. */}
          <div className="relative max-w-[344px] pt-10 pr-6 md:max-w-[360px] md:pr-10 lg:max-w-[320px] lg:pt-16">
            <div aria-hidden className="absolute top-0 right-0 bottom-24 -left-[100vw] -z-10 bg-sand lg:right-10" />
            {/* At most 320px wide on phones, 280px on desktop: the source has ~320px of real detail (docs/founder-photo-review.html). */}
            <Unmask className="relative aspect-[4/5] w-full max-w-[320px] rounded-sm lg:max-w-[280px]">
              <Photo image={founder.photo} sizes="(min-width: 1024px) 280px, 320px" />
            </Unmask>
            <FadeUp className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-xl text-olive italic">{founder.name}</span>
              <span className="text-[11px] font-medium tracking-tagline text-taupe uppercase">{founder.role}</span>
            </FadeUp>
          </div>
        </div>

        {/* Story */}
        <div className="order-1 lg:order-2 lg:col-span-6 lg:col-start-7 lg:pt-6">
          <SectionHeading number={numbered ? "01" : undefined} eyebrow="Our story" title={["A personal approach", "to landmark homes."]} />
          <Stagger className="mt-10 max-w-[56ch] space-y-5 text-base leading-relaxed text-espresso md:text-[17px]">
            {founder.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Stagger>

          {quote && (
            <FadeUp className="mt-10 max-w-[52ch]">
              <PullQuote t={quote} />
            </FadeUp>
          )}

          {showStats && <Stats />}

          {aboutLink && (
            <FadeUp className="mt-12">
              <ButtonLink href="/about" variant="text" arrow>
                Our story
              </ButtonLink>
            </FadeUp>
          )}
        </div>
      </div>
    </section>
  );
}

/** Story without a portrait: heading left, paragraphs right, a gold rule between. */
function StoryOnly({ numbered, aboutLink, founderLine }: { numbered: boolean; aboutLink: boolean; founderLine: boolean }) {
  return (
    <section aria-label="Our story" className="relative overflow-hidden bg-linen py-24 md:py-36">
      <div className="container-site relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <SectionHeading number={numbered ? "01" : undefined} eyebrow="Our story" title={["A personal approach", "to landmark homes."]} />
        </div>
        <div className="lg:col-span-6 lg:col-start-7 lg:pt-[clamp(4.25rem,9vw,7.5rem)]">
          <GoldRule className="mb-10" />
          <Stagger className="max-w-[56ch] space-y-5 text-base leading-relaxed text-espresso md:text-[17px]">
            {story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Stagger>
          {founderLine && founder && (
            <FadeUp className="mt-6">
              <Link
                href="/about"
                className="rounded-sm text-[13px] text-taupe underline decoration-taupe/40 underline-offset-4 transition-colors duration-500 ease-std hover:text-olive hover:decoration-olive focus-visible:ring-2 focus-visible:ring-clay focus-visible:outline-none"
              >
                Founded by {founder.name} <span className="whitespace-nowrap">· {founder.role}</span>
              </Link>
            </FadeUp>
          )}
          <Stats />
          {aboutLink && (
            <FadeUp className="mt-12">
              <ButtonLink href="/about" variant="text" arrow>
                Our story
              </ButtonLink>
            </FadeUp>
          )}
        </div>
      </div>
    </section>
  );
}

/** The numbers row: two columns on phones, four from sm. Hidden while `stats` is empty. */
/** The stats row. `bare`: no top rule or margin (inside the About hero panel). */
export function Stats({ bare = false }: { bare?: boolean }) {
  if (stats.length === 0) return null;
  return (
    <Stagger as="ul" itemAs="li" className={`grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 ${bare ? "" : "mt-12 border-t border-espresso/10 pt-10"}`}>
      {stats.map((s) => (
        <div key={s.label}>
          <p className="font-display text-5xl leading-none text-olive">{s.value}</p>
          <p className="mt-3 text-[11px] leading-relaxed font-medium tracking-tagline text-taupe uppercase">{s.label}</p>
        </div>
      ))}
    </Stagger>
  );
}
