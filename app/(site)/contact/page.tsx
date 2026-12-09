import type { Metadata } from "next";
import Image from "next/image";
import { settings } from "@/content/settings";
import { founder } from "@/content/home";
import { mailHref, whatsappHref } from "@/lib/whatsapp";
import { PageHero } from "@/components/layout/PageHero";
import { Enquiry } from "@/components/home/Enquiry";
import { ArrowIcon } from "@/components/ui/Button";
import { FadeUp } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { MailIcon, PinIcon, WhatsAppIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
  description: "Contact Dhaarvi Realty in Hyderabad: call or WhatsApp +91 91603 04234, or send an enquiry about a project.",
};

/** A direct-contact card: a large tap target with an icon, the channel and its value. */
function DirectCard({ href, icon, label, value, external }: { href?: string; icon: React.ReactNode; label: string; value: string; external?: boolean }) {
  const body = (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-champagne text-olive">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[11px] font-medium tracking-tagline text-champagne uppercase">{label}</span>
        <span className="mt-1 block truncate text-base text-linen">{value}</span>
      </span>
      {href && <ArrowIcon className="ml-auto shrink-0 text-champagne" />}
    </>
  );
  const box = "group flex min-h-[76px] items-center gap-4 rounded-sm bg-olive-deep/50 px-5 py-4 ring-1 ring-champagne/30";
  return (
    <li>
      {href ? (
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={`${box} transition-colors duration-500 ease-std hover:bg-olive-deep hover:ring-champagne focus-visible:ring-2 focus-visible:ring-champagne focus-visible:outline-none`}
        >
          {body}
        </a>
      ) : (
        <p className={box}>{body}</p>
      )}
    </li>
  );
}

/**
 * Contact: split olive hero (headline left; Call / WhatsApp / Email cards and
 * the founder's portrait right), the enquiry form straight after, then the
 * office. ?property=<slug> pre-fills the form (read inside <Suspense> in Enquiry).
 */
export default function ContactPage() {
  return (
    <>
      <PageHero
        crumbs={[{ name: "Contact", href: "/contact" }]}
        eyebrow="Contact"
        title={["Talk", "to us."]}
        intro={`WhatsApp us or send the form below. We're in ${settings.city} and cover Rajendra Nagar, Kokapet, Mamidipally, Kollur and Kukatpally.`}
        size="md"
        className="pb-24! md:pb-32!"
        aside={
          <div data-track-area="contact-hero">
            <ul className="grid gap-3">
              <li>
                {/* One large WhatsApp card: the number as text (to read or copy), opening the chat. */}
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-28 items-center gap-5 rounded-sm bg-olive-deep/50 px-6 py-6 ring-1 ring-champagne/30 transition-colors duration-500 ease-std hover:bg-olive-deep hover:ring-champagne focus-visible:ring-2 focus-visible:ring-champagne focus-visible:outline-none md:px-7"
                >
                  <WhatsAppIcon className="h-10 w-10" />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-medium tracking-tagline text-champagne uppercase">WhatsApp</span>
                    <span className="mt-1.5 block font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-tight whitespace-nowrap text-linen">{settings.phone}</span>
                    <span className="mt-1 block text-sm text-sand">Chat with us</span>
                  </span>
                  <ArrowIcon className="ml-auto shrink-0 text-champagne" />
                </a>
              </li>
              {settings.email && <DirectCard href={mailHref()} icon={<MailIcon className="h-5 w-5" />} label="Email" value={settings.email} />}
            </ul>
            {founder?.photo && (
              // The founder's small round portrait (shown 56px; real detail is ~320px, so sharp).
              <div className="mt-6 flex items-center gap-4">
                <Image src={founder.photo.src} alt={founder.photo.alt} width={56} height={56} sizes="56px" className="size-14 shrink-0 rounded-full object-cover object-[50%_25%] ring-1 ring-champagne/60" />
                <p className="text-[11px] leading-relaxed font-medium tracking-tagline text-champagne uppercase">Talk to {founder.shortName} directly</p>
              </div>
            )}
          </div>
        }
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
