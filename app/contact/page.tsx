import type { Metadata } from "next";
import { settings } from "@/content/settings";
import { PageHeader } from "@/components/layout/PageHeader";
import { Enquiry } from "@/components/home/Enquiry";
import { FadeUp } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { PinIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell Dhaarvi Realty what you're looking for. Enquire online, on WhatsApp or by phone.",
};

/**
 * Contact: enquiry card (form + direct contact details), then the office.
 * ?property=<slug> pre-fills the form (read inside <Suspense> in Enquiry).
 */
export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title={["Tell us what", "you're looking for."]}
        intro="[PLACEHOLDER] One line on how quickly Dhaarvi replies and the best way to reach the team."
      />
      <Enquiry variant="contact" />

      <section aria-label="Office" className="bg-sand py-24 md:py-32">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-4">
            <FadeUp>
              <Eyebrow tone="sand">Visit us</Eyebrow>
            </FadeUp>
            <FadeUp delay={0.1}>
              <p className="mt-6 font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-olive">Our office</p>
              <p className="mt-4 flex items-start gap-3 text-base leading-relaxed text-espresso">
                <span className="mt-1 shrink-0 text-clay">
                  <PinIcon />
                </span>
                {settings.address}
              </p>
              <p className="mt-3 text-sm text-taupe">[PLACEHOLDER] Office hours</p>
            </FadeUp>
          </div>
          <FadeUp delay={0.15} className="lg:col-span-8">
            <div className="grid aspect-[16/9] place-items-center rounded-sm bg-linen px-6 text-center">
              <div>
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full text-clay ring-1 ring-clay/40">
                  <PinIcon className="h-5 w-5" />
                </span>
                <p className="mt-4 font-display text-2xl text-olive">Map coming soon</p>
                <p className="mt-2 text-sm text-taupe">The map appears once the office address is confirmed.</p>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>
    </>
  );
}
