import type { Metadata } from "next";
import { PAGES, pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { IntroFounder } from "@/components/home/IntroFounder";
import { Partners } from "@/components/home/Partners";
import { WhyDhaarvi } from "@/components/home/WhyDhaarvi";
import { Process } from "@/components/home/Process";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { settings } from "@/content/settings";
import { clientFacts } from "@/content/home";
import { JsonLd } from "@/components/seo/JsonLd";
import { founderPerson } from "@/lib/schema";

export const metadata: Metadata = pageMetadata(PAGES.about);

/** About: founder story, partner developers, values, process, then a CTA band. Reuses the homepage sections without their numbers. */
export default function AboutPage() {
  const person = founderPerson();
  return (
    <>
      {person && <JsonLd data={person} />}
      <PageHeader
        eyebrow="About Dhaarvi"
        title={["Building trust,", "creating landmarks."]}
        intro={`Dhaarvi Realty is a Hyderabad real-estate sales partner for Prestige, Godrej, Brigade, Vaishnaoi and Sreenivasa projects, with ${clientFacts.yearsExperience} years of experience and ${clientFacts.clientDeals} successful client deals.`}
      />
      <IntroFounder numbered={false} aboutLink={false} founderBlock />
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
                {`Call or WhatsApp ${settings.phone}, or send an enquiry and we'll get back to you.`}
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
