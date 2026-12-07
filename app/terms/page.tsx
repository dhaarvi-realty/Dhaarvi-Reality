import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "Terms for using the Dhaarvi Realty website.",
};

// Placeholder structure only. The final text must come from the client's legal adviser.
export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title={["Terms", "of use."]}
      updated="[PLACEHOLDER]"
      sections={[
        { heading: "About this website", body: ["[PLACEHOLDER] Who runs the site and its role as an authorised sales partner."] },
        { heading: "Listing information", body: ["[PLACEHOLDER] That prices, plans and availability come from developers and may change; RERA details."] },
        { heading: "No offer", body: ["[PLACEHOLDER] That nothing on the site is a binding offer or advice."] },
        { heading: "Intellectual property", body: ["[PLACEHOLDER] Ownership of content, logos and photography."] },
        { heading: "Liability", body: ["[PLACEHOLDER] Limits of liability."] },
        { heading: "Governing law", body: ["[PLACEHOLDER] Governing law and jurisdiction."] },
      ]}
    />
  );
}
