import Image from "next/image";
import { enquiryImage, founder } from "@/content/home";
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
 * `variant="contact"`: no heading (the page header has it), a shorter olive
 * block continuing the header, and the form pre-filled from ?property=<slug>.
 */
export function Enquiry({ variant = "home", number = "07" }: { variant?: "home" | "contact"; /** Homepage section number (08 when Testimonials shows). */ number?: string }) {
  const home = variant === "home";
  return (
    <section id="enquiry" aria-label="Enquire" className="relative scroll-mt-24 bg-linen pb-24 md:pb-36">
      <div aria-hidden className={`absolute inset-x-0 top-0 bg-olive ${home ? "h-[620px] md:h-[760px]" : "h-48 md:h-64"}`} />
      <div className={`container-site relative ${home ? "pt-24 md:pt-36" : ""}`}>
        {home && <SectionHeading number={number} tone="olive" eyebrow="Enquire" title={["Tell us what", "you're looking for."]} />}

        <FadeUp className={`grid rounded-sm bg-white shadow-raised lg:grid-cols-12 ${home ? "mt-14 md:mt-20" : ""}`}>
          <div className="relative lg:col-span-5">
            <Unmask className="relative aspect-[4/3] rounded-t-sm lg:absolute lg:inset-0 lg:aspect-auto lg:rounded-l-sm lg:rounded-tr-none">
              <Photo image={enquiryImage} sizes="(min-width: 1024px) 40vw, 100vw" />
            </Unmask>
            <div data-track-area="enquiry-contact" className="relative bg-olive p-7 md:p-9 lg:absolute lg:right-10 lg:bottom-10 lg:left-10">
              {!home && founder?.photo ? (
                // Contact page: the founder's small round portrait (shown 56px; real detail is ~320px, so sharp).
                <div className="flex items-center gap-4">
                  <Image src={founder.photo.src} alt={founder.photo.alt} width={56} height={56} sizes="56px" className="size-14 shrink-0 rounded-full object-cover object-[50%_25%] ring-1 ring-champagne/60" />
                  <p className="text-[11px] leading-relaxed font-medium tracking-tagline text-champagne uppercase">Talk to {founder.shortName} directly</p>
                </div>
              ) : (
                <p className="text-[11px] font-medium tracking-tagline text-champagne uppercase">Talk to us directly</p>
              )}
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
            {home ? <EnquiryForm /> : <EnquiryForm fromUrl placement="contact" />}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
