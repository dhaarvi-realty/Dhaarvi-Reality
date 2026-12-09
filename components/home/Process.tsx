import { process } from "@/content/home";
import { FadeUp, GoldRule } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";

/** Section 10: four steps on a gold line that draws in (horizontal desktop, vertical mobile). */
export function Process({ numbered = true }: { numbered?: boolean }) {
  return (
    <section aria-label="Our process" className="bg-linen py-24 md:py-36">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeading number={numbered ? "06" : undefined} eyebrow="How we work" title={["From first call", "to your keys."]} />
          </div>
        </div>

        <div className="relative mt-16 md:mt-24">
          {/* Desktop line through the nodes */}
          <GoldRule className="absolute top-[5px] right-0 left-0 hidden lg:block" />
          {/* Mobile line down the left */}
          <GoldRule vertical className="absolute top-2 bottom-2 left-[5px] lg:hidden" />

          <ol className="grid gap-12 lg:grid-cols-4 lg:gap-10">
            {process.map((step, i) => (
              <li key={step.title} className="relative pl-10 lg:pl-0">
                {/* Node sits outside FadeUp so its transform can't shift it off the line. */}
                <span aria-hidden className="absolute top-0 left-0 h-[11px] w-[11px] rounded-full border border-gold-light bg-linen lg:static lg:block" />
                <FadeUp delay={0.3 + i * 0.3}>
                  <span
                    aria-hidden
                    data-number={String(i + 1).padStart(2, "0")}
                    className="block font-display text-7xl leading-none text-sand before:content-[attr(data-number)] lg:mt-10 lg:text-8xl"
                  />
                  <h3 className="mt-4 font-display text-3xl text-olive md:text-4xl">{step.title}</h3>
                  <p className="mt-3 max-w-[30ch] text-base leading-relaxed text-taupe">{step.text}</p>
                </FadeUp>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
