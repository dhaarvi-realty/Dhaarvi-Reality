import type { Metadata } from "next";
import { settings } from "@/content/settings";
import { PageHeader } from "@/components/layout/PageHeader";
import { Enquiry } from "@/components/home/Enquiry";
import { FadeUp } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { PinIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
  description: "Contact Dhaarvi Realty in Hyderabad: call or WhatsApp +91 91603 04234, or send an enquiry about a project.",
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
        intro={`Call or WhatsApp ${settings.phone}, or send the form below. We're in ${settings.city} and cover Rajendra Nagar, Kokapet, Mamidipally, Kollur and Kukatpally.`}
      />
      <Enquiry variant="contact" />

      {/* Office block: hidden until the client confirms the address. */}
      {settings.address && (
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
            </FadeUp>
          </div>
          <FadeUp delay={0.15} className="lg:col-span-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-linen">
              <iframe
                title="Map showing the Dhaarvi Realty office"
                src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          </FadeUp>
        </div>
      </section>
      )}
    </>
  );
}
