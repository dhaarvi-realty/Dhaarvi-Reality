import { enquiryImage } from "@/content/home";
import { settings } from "@/content/settings";
import { mailHref, telHref, whatsappHref } from "@/lib/whatsapp";
import { FadeUp, Unmask } from "@/components/motion";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/ui/icons";
import { EnquiryForm } from "./EnquiryForm";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";

function Contact({ href, icon, children, external }: { href?: string; icon: React.ReactNode; children: React.ReactNode; external?: boolean }) {
  const body = (
    <>
      <span className="mt-0.5 shrink-0 text-champagne">{icon}</span>
      <span>{children}</span>
    </>
  );
  return (
    <li>
      {href ? (
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="flex items-start gap-3 rounded-sm text-sm text-linen transition-colors duration-500 hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        >
          {body}
        </a>
      ) : (
        <p className="flex items-start gap-3 text-sm text-linen">{body}</p>
      )}
    </li>
  );
}

/**
 * Section 12: olive block behind a split card (photo + contact | form).
 * `variant="contact"`: the form card only (the /contact hero has the heading
 * and the direct-contact cards), overlapping the hero's bottom edge, with the
 * form pre-filled from ?property=<slug>.
 */
export function Enquiry({ variant = "home", number = "07" }: { variant?: "home" | "contact"; /** Homepage section number (08 when Testimonials shows). */ number?: string }) {
  const home = variant === "home";
  if (!home)
    return (
      <section id="enquiry" aria-label="Enquiry form" className="relative z-10 scroll-mt-24 bg-linen pb-24 md:pb-36">
        <div className="container-site relative -mt-16 md:-mt-24">
          <FadeUp instant className="mx-auto max-w-[880px] rounded-sm bg-white p-7 shadow-raised md:p-12 lg:p-16">
            <EnquiryForm fromUrl placement="contact" />
          </FadeUp>
        </div>
      </section>
    );
  return (
    <section id="enquiry" aria-label="Enquire" className="relative scroll-mt-24 bg-linen pb-24 md:pb-36">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[620px] bg-olive md:h-[760px]" />
      <div className="container-site relative pt-24 md:pt-36">
        <SectionHeading number={number} tone="olive" eyebrow="Enquire" title={["Tell us what", "you're looking for."]} />

        <FadeUp className="mt-14 grid rounded-sm bg-white shadow-raised md:mt-20 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Unmask className="relative aspect-[4/3] rounded-t-sm lg:absolute lg:inset-0 lg:aspect-auto lg:rounded-l-sm lg:rounded-tr-none">
              <Photo image={enquiryImage} sizes="(min-width: 1024px) 40vw, 100vw" />
            </Unmask>
            <div data-track-area="enquiry-contact" className="relative bg-olive p-7 md:p-9 lg:absolute lg:right-10 lg:bottom-10 lg:left-10">
              {/* Team wording only: the client doesn't want visitors sent to him personally. */}
              <p className="text-[11px] font-medium tracking-tagline text-champagne uppercase">Talk to us directly</p>
              <ul className="mt-5 space-y-3.5">
                <Contact href={telHref()} icon={<PhoneIcon />}>
                  {settings.phone}
                </Contact>
                <Contact href={whatsappHref()} icon={<WhatsAppIcon className="h-4 w-4" />} external>
                  Chat on WhatsApp
                </Contact>
                {settings.email && (
                  <Contact href={mailHref()} icon={<MailIcon />}>
                    {settings.email}
                  </Contact>
                )}
                {settings.address && <Contact icon={<PinIcon />}>{settings.address}</Contact>}
              </ul>
            </div>
          </div>
          <div className="p-7 md:p-12 lg:col-span-7 lg:min-h-[640px] lg:p-16">
            <EnquiryForm />
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
