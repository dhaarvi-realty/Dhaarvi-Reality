import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { IntroFounder } from "@/components/home/IntroFounder";
import { Partners } from "@/components/home/Partners";
import { WhyDhaarvi } from "@/components/home/WhyDhaarvi";
import { Process } from "@/components/home/Process";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description: "Dhaarvi Realty: an authorised sales partner for leading developers, offering personal guidance from first call to keys.",
};

/** About: founder story, partner developers, values, process, then a CTA band. Reuses the homepage sections without their numbers. */
export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Dhaarvi"
        title={["Building trust,", "creating landmarks."]}
        intro="[PLACEHOLDER] One or two lines on who Dhaarvi Realty is and who it works for."
      />
      <IntroFounder numbered={false} aboutLink={false} />
      <Partners />
      <WhyDhaarvi numbered={false} />
      <Process numbered={false} />

      <section aria-label="Talk to us" className="bg-sand py-24 md:py-32">
        <div className="container-site flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <FadeUp>
              <Eyebrow tone="sand">Next step</Eyebrow>
            </FadeUp>
            <LineReveal
              className="mt-6 font-display text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.05] font-normal text-olive"
              lines={["Ready when", <em key="accent" className="text-clay italic">you are.</em>]}
            />
            <FadeUp delay={0.2}>
              <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-espresso md:text-[17px]">
                [PLACEHOLDER] One line inviting visitors to get in touch.
              </p>
            </FadeUp>
          </div>
          <FadeUp delay={0.2} className="flex flex-wrap gap-4">
            <ButtonLink href="/contact" arrow>
              Talk to us
            </ButtonLink>
            <ButtonLink href="/properties" variant="outline">
              Browse properties
            </ButtonLink>
          </FadeUp>
        </div>
      </section>
    </>
  );
}
