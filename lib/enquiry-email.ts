import { areaBySlug } from "@/content/areas";
import { propertyBySlug } from "@/content/properties";
import { formatPhone, type Enquiry } from "@/lib/enquiry";
import { PROPERTY_TYPES } from "@/lib/format";
import { categoryLabel } from "@/lib/category";
import { SITE_URL } from "@/lib/site";

// Email clients ignore CSS variables: these are the --espresso and --taupe values from styles/tokens.css.
const ESPRESSO = "#2F2A26";
const TAUPE = "#6B5950";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/**
 * Subject, plain text and HTML for an enquiry email. Pure (no sending), so it
 * can be checked on its own. `e` must already be validated by enquirySchema,
 * so `e.phone` is E.164 (+919876543210, +971501234567).
 */
export function buildEnquiryEmail(e: Enquiry) {
  const property = e.property ? propertyBySlug(e.property) : undefined;
  const propertyUrl = property ? `${SITE_URL}/properties/${property.slug}` : undefined;
  const phoneDigits = e.phone.replace(/\D/g, "");

  const rows: { label: string; text: string; html: string }[] = [];
  if (property && propertyUrl) {
    rows.push({ label: "Property", text: `${property.name} (${propertyUrl})`, html: `<a href="${esc(propertyUrl)}">${esc(property.name)}</a>` });
    // The listing's category, e.g. "Commercial (for rent)", so rent enquiries stand out.
    const category = categoryLabel(property);
    rows.push({ label: "Category", text: category, html: esc(category) });
  }
  rows.push(
    { label: "Name", text: e.name, html: esc(e.name) },
    {
      label: "Phone",
      text: `${formatPhone(e.phone)} (WhatsApp: https://wa.me/${phoneDigits})`,
      html: `<a href="tel:${esc(e.phone)}">${esc(formatPhone(e.phone))}</a> · <a href="https://wa.me/${phoneDigits}">WhatsApp</a>`,
    },
    {
      label: "Email",
      text: e.email || "Not given",
      html: e.email ? `<a href="mailto:${esc(e.email)}">${esc(e.email)}</a>` : "Not given",
    },
  );
  const interest = PROPERTY_TYPES.find((t) => t.value === e.interest)?.enquiryLabel ?? "Not sure yet";
  const area = areaBySlug(e.area)?.name ?? "Open to suggestions";
  const contact = e.contactBy === "call" ? "Call" : "WhatsApp";
  rows.push(
    { label: "Preferred contact", text: contact, html: esc(contact) },
    { label: "Interested in", text: interest, html: esc(interest) },
    { label: "Preferred area", text: area, html: esc(area) },
  );

  const subject = `New enquiry: ${e.name}${property ? ` · ${property.name}` : ""}`;
  const text = [
    "New enquiry from dhaarvirealty.in",
    "",
    ...rows.map((r) => `${r.label}: ${r.text}`),
    "",
    "Message:",
    e.message || "(none)",
  ].join("\n");

  const htmlRows = rows
    .map(
      (r) =>
        `<tr><td style="padding:6px 16px 6px 0;color:${TAUPE};vertical-align:top">${r.label}</td><td style="padding:6px 0">${r.html}</td></tr>`,
    )
    .join("");
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:${ESPRESSO}">
<p style="margin:0 0 16px">New enquiry from dhaarvirealty.in</p>
<table style="border-collapse:collapse">${htmlRows}</table>
<p style="margin:20px 0 4px;color:${TAUPE}">Message</p>
<p style="margin:0;white-space:pre-wrap">${e.message ? esc(e.message) : "(none)"}</p>
</div>`;

  return { subject, text, html };
}
