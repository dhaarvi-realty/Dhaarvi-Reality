import { whyDhaarvi } from "@/content/home";
import { FadeUp, GoldRule, Stagger } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";

/** Section 9: olive band, large pull quote left, numbered reasons right. */
export function WhyDhaarvi({ numbered = true }: { numbered?: boolean }) {
  return (
    <section aria-label="Why Dhaarvi" className="overflow-hidden bg-olive py-24 text-linen md:py-36">
      <div className="container-site grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <SectionHeading number={numbered ? "05" : undefined} tone="olive" eyebrow="Why Dhaarvi" title={["Why choose", "Dhaarvi."]} />
          {whyDhaarvi.quote && (
          <FadeUp delay={0.2}>
            <figure className="relative mt-14">
              <span
                aria-hidden
                className="pointer-events-none absolute -top-20 -left-3 font-display text-[12rem] leading-none text-olive-deep select-none"
              >
                &ldquo;
              </span>
              <blockquote className="relative font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.2] text-champagne italic">
                {whyDhaarvi.quote.text}
              </blockquote>
              <figcaption className="relative mt-8 flex items-center gap-3 text-[11px] font-medium tracking-tagline text-champagne uppercase">
                <span aria-hidden className="h-px w-8 bg-current" />
                {whyDhaarvi.quote.attribution}
              </figcaption>
            </figure>
          </FadeUp>
          )}
        </div>

        <div className={`lg:col-span-6 lg:col-start-7 ${numbered ? "lg:pt-[clamp(4.25rem,9vw,7.5rem)]" : ""}`}>
          <GoldRule />
          <Stagger as="ol" itemAs="li" delay={0.2}>
            {whyDhaarvi.reasons.map((r, i) => (
              <div key={r.title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-champagne/20 py-7 md:grid-cols-[4.5rem_1fr] md:py-9">
                <span className="pt-2 text-[11px] font-medium tracking-tagline text-champagne">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-3xl leading-tight text-linen md:text-4xl">{r.title}</h3>
                  <p className="mt-2 max-w-[48ch] text-base leading-relaxed text-sand">{r.text}</p>
                </div>
              </div>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
