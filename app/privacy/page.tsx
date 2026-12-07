import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Dhaarvi Realty collects, uses and protects your personal information.",
};

// Placeholder structure only. The final text must come from the client's legal adviser.
export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title={["Privacy", "policy."]}
      updated="[PLACEHOLDER]"
      sections={[
        { heading: "Who we are", body: ["[PLACEHOLDER] Company name, registered address and contact for privacy questions."] },
        { heading: "What we collect", body: ["[PLACEHOLDER] The details collected through enquiry forms, WhatsApp, calls and analytics."] },
        { heading: "How we use it", body: ["[PLACEHOLDER] Replying to enquiries, sharing listings and improving the website."] },
        { heading: "Sharing", body: ["[PLACEHOLDER] When details are shared with developers or service providers, and on what basis."] },
        { heading: "Retention and your rights", body: ["[PLACEHOLDER] How long data is kept and how to ask for access, correction or deletion."] },
        { heading: "Cookies and analytics", body: ["[PLACEHOLDER] The cookies and analytics tools the site uses."] },
        { heading: "Contact", body: ["[PLACEHOLDER] Who to contact about this policy."] },
      ]}
    />
  );
}
