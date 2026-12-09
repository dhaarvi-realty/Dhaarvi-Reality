import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { settings } from "@/content/settings";
import { LEGAL_UPDATED } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "Terms for using dhaarvirealty.in: where listing information comes from, prices on request, and no offer or guarantee.",
  alternates: { canonical: "/terms" },
};

// CLIENT REVIEW REQUIRED BEFORE LAUNCH. Plain-English draft written from what
// the site does. Not legal advice: the client (ideally with their adviser)
// must confirm it, in particular the governing-law section, before launch.
export default function TermsPage() {
  return (
    <LegalPage
      crumb={{ name: "Terms of use", href: "/terms" }}
      eyebrow="Legal"
      title={["Terms", "of use."]}
      updated={LEGAL_UPDATED}
      sections={[
        {
          heading: "About this website",
          body: [
            `dhaarvirealty.in is run by Dhaarvi Realty, a real-estate sales partner in ${settings.city}. We help buyers find and buy homes in projects by the developers we work with. By using the site you agree to these terms.`,
          ],
        },
        {
          heading: "Listing information",
          body: [
            "Project details on this site, such as configurations, sizes, possession dates, status and RERA registration numbers, come from the developers and from public RERA records. Developers can change plans, specifications, availability and timelines, so details may change without notice.",
            "Please check the current details with us and on the Telangana RERA website (rera.telangana.gov.in) before making any decision.",
            "Prices are shared on request because they depend on the unit, floor and the developer's current offer.",
          ],
        },
        {
          heading: "No offer or guarantee",
          body: [
            "Nothing on this site is an offer, a booking or a promise of availability, price or possession date. A purchase is only made through the developer's own application, agreement and payment process.",
            "Information on the site is general and isn't legal, financial or tax advice.",
          ],
        },
        {
          heading: "Pictures",
          body: [
            "Where a project shows its name on an olive card instead of a photo, we don't yet have approved photos of it. The few general photos elsewhere on the site set the mood and don't show any specific project.",
          ],
        },
        {
          heading: "Names, logos and content",
          body: [
            "Developer and project names belong to their owners and are used only to identify the projects. The Dhaarvi Realty name, logo and the site's design and text belong to Dhaarvi Realty and mustn't be copied without permission.",
          ],
        },
        {
          heading: "Links to other sites",
          body: [
            "Links to WhatsApp, Google Maps, RERA or developer websites take you to services we don't control; their own terms apply.",
          ],
        },
        {
          heading: "Liability",
          body: [
            "We take care to keep the site accurate, but we can't guarantee it's complete, current or always available. To the extent the law allows, Dhaarvi Realty isn't liable for any loss from relying on the site's information without confirming it with us and the developer.",
          ],
        },
        {
          heading: "Governing law",
          body: ["These terms are governed by the laws of India, and the courts in Hyderabad, Telangana have jurisdiction."],
        },
        {
          heading: "Contact and changes",
          body: [
            `Questions about these terms: call or WhatsApp ${settings.phone}. If we change these terms we'll update this page and the date at the top.`,
          ],
        },
      ]}
    />
  );
}
