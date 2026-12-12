import type { Metadata } from "next";
import { PAGES, pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/layout/LegalPage";
import { settings } from "@/content/settings";
import { ANALYTICS_DISCLOSURE as GA, GA_OPT_OUT_URL, PRIVACY_UPDATED } from "@/lib/legal";

export const metadata: Metadata = pageMetadata(PAGES.privacy);

// CLIENT REVIEW REQUIRED BEFORE LAUNCH. Plain-English draft written from what
// the site actually does (enquiry form via Resend, Cloudflare Turnstile, GA4
// when enabled, Vercel hosting, WhatsApp/phone links) with the basics of
// India's Digital Personal Data Protection Act, 2023. It is not legal advice:
// the client (ideally with their adviser) must confirm it, especially the
// sharing-with-developers and retention sections, and update PRIVACY_UPDATED.

const link =
  "rounded-sm text-clay underline decoration-clay/40 underline-offset-4 transition-colors duration-500 hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay";

export default function PrivacyPage() {
  const phone = settings.phone;
  return (
    <LegalPage
      crumb={{ name: "Privacy policy", href: "/privacy" }}
      eyebrow="Legal"
      title={["Privacy", "policy."]}
      updated={PRIVACY_UPDATED}
      sections={[
        {
          heading: "Who we are",
          body: [
            `Dhaarvi Realty is a real-estate sales partner based in ${settings.city}, India. This policy explains what we do with the personal details you give us through dhaarvirealty.in, WhatsApp and phone calls.`,
            `For any question about your data, or to use the rights below, call or WhatsApp us on ${phone}.`,
          ],
        },
        {
          heading: "What we collect",
          body: [
            "When you send the enquiry form we receive your name, phone number, your email address if you add one, the property type and area you're interested in, the project you're asking about (if any) and your message.",
            "If you message or call us, we receive your phone number and whatever you choose to tell us.",
            "Through Google Analytics (see Cookies and analytics below), we receive general usage information such as pages visited, device type and approximate location. It does not include your name, phone number or email.",
          ],
        },
        {
          heading: "Why we use it",
          body: [
            "We use your details only to reply to your enquiry, share information about projects that match what you asked for, arrange site visits and help you through a purchase if you go ahead.",
            "We don't sell your details, and we don't add you to marketing lists without asking.",
          ],
        },
        {
          heading: "Your consent",
          body: [
            "By sending the form, messaging or calling us, you agree to us using your details for the purposes above. You can withdraw that consent at any time by telling us on the number above; we'll then stop contacting you and delete your details, except anything the law requires us to keep.",
          ],
        },
        {
          heading: "Who we share it with",
          body: [
            "If you ask about a particular project, we may share your name and phone number with that project's developer to register your interest or arrange a visit. We'll tell you before we do.",
            "We also use a few service providers to run the website: Vercel hosts the site; Resend delivers enquiry form emails to our inbox; Cloudflare Turnstile checks that a form was sent by a person and not a bot; Google Analytics 4 measures how the site is used. They process data on our behalf and may store it outside India.",
            "We may disclose details if the law requires it.",
          ],
        },
        {
          heading: "Cookies and analytics",
          body: [
            GA.what,
            GA.cookies,
            GA.events,
            "Cloudflare Turnstile may set a cookie or read browser signals to tell people from bots when you use the form.",
            <>
              {GA.optOut}{" "}
              <a href={GA_OPT_OUT_URL} target="_blank" rel="noopener noreferrer" className={link}>
                {GA.optOutLink}
              </a>
              .
            </>,
          ],
        },
        {
          heading: "WhatsApp and phone",
          body: [
            "The WhatsApp buttons open WhatsApp with a ready-made message; the call buttons open your phone's dialler. Messages and calls are then handled by WhatsApp or your phone provider under their own privacy terms.",
          ],
        },
        {
          heading: "How long we keep it",
          body: [
            "We keep enquiry details while we're helping you and for up to two years after our last contact, so we can pick up where we left off if you come back. After that we delete them, unless the law requires us to keep them longer (for example, records of a completed purchase).",
          ],
        },
        {
          heading: "Your rights",
          body: [
            `Under India's Digital Personal Data Protection Act, 2023 you can ask us to tell you what personal data we hold about you, correct or update it, delete it, or stop using it. You can also raise a grievance with us, and nominate someone to exercise these rights for you. Call or WhatsApp ${phone} and we'll respond as soon as we can.`,
            "If you're not satisfied with our response, you can complain to the Data Protection Board of India.",
          ],
        },
        {
          heading: "Keeping it safe",
          body: [
            "The site is served over HTTPS, enquiry emails go only to our own inbox, and access to your details is limited to the people helping you.",
          ],
        },
        {
          heading: "Changes",
          body: ["If we change this policy we'll update this page and the date at the top."],
        },
      ]}
    />
  );
}
