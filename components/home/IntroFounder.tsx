import { founder, stats, story } from "@/content/home";
import { FadeUp, GoldRule, Stagger, Unmask } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";

/**
 * Section 5: magazine spread. Portrait over a sand block that bleeds off the
 * left edge, story beside it. Until the client supplies the founder's name,
 * portrait and story, the factual company story is shown on its own.
 */
export function IntroFounder({ numbered = true, aboutLink = true }: { numbered?: boolean; aboutLink?: boolean }) {
  if (!founder?.photo) return <StoryOnly numbered={numbered} aboutLink={aboutLink} />;
  return (
    <section aria-label="Our story" className="overflow-hidden bg-linen py-24 md:py-36">
      <div className="container-site grid gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Portrait */}
        <div className="relative order-2 lg:order-1 lg:col-span-5">
          <div aria-hidden className="absolute top-16 right-12 bottom-24 -left-[100vw] bg-sand lg:top-0 lg:right-16" />
          <div className="relative pt-10 pr-10 lg:pt-24 lg:pr-0">
            <Unmask className="relative aspect-[4/5] rounded-sm">
              <Photo image={founder.photo} sizes="(min-width: 1024px) 34vw, 85vw" position="55% 30%" />
            </Unmask>
            <FadeUp className="mt-5 flex items-baseline gap-3">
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

          {stats.length > 0 && (
            <Stagger as="ul" itemAs="li" className="mt-12 grid grid-cols-2 gap-8 border-t border-espresso/10 pt-10 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="font-display text-5xl text-olive">{s.value}</p>
                  <p className="mt-2 text-[11px] font-medium tracking-tagline text-taupe uppercase">{s.label}</p>
                </div>
              ))}
            </Stagger>
          )}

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
function StoryOnly({ numbered, aboutLink }: { numbered: boolean; aboutLink: boolean }) {
  return (
    <section aria-label="Our story" className="relative overflow-hidden bg-linen py-24 md:py-36">
      <div className="container-site relative grid gap-12 lg:grid-cols-12 lg:gap-10">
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
