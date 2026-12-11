/**
 * Enquiry form constants and types without the zod schema, so the form can
 * render without shipping zod; the validator (lib/enquiry.ts) loads on first
 * focus or submit. lib/enquiry.ts re-exports all of this.
 */

/** Name of the hidden honeypot input. Real visitors never see or fill it. */
export const HONEYPOT_FIELD = "website_confirm";
/** Field Turnstile adds to the form with its token. */
export const TURNSTILE_FIELD = "cf-turnstile-response";

export const PHONE_ERROR = "Enter a mobile number, with country code if outside India.";
export const PHONE_HINT = "98765 43210 or +971 50 123 4567";

export type EnquiryField = "name" | "phone" | "email" | "message";

/** How the visitor would like our team to reach them. WhatsApp is the default. */
export const CONTACT_OPTIONS = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "call", label: "Call" },
] as const;
export type ContactBy = (typeof CONTACT_OPTIONS)[number]["value"];
export const DEFAULT_CONTACT: ContactBy = "whatsapp";

/**
 * The success message: "Thanks, Priya. Our team will reach you on WhatsApp
 * shortly." / "… will call you shortly." No time promise beyond "shortly".
 */
export function successLines(firstName: string, contactBy: ContactBy): [string, string] {
  const thanks = firstName ? `Thanks, ${firstName}.` : "Thanks.";
  return [thanks, contactBy === "call" ? "Our team will call you shortly." : "Our team will reach you on WhatsApp shortly."];
}
export type FieldErrors = Partial<Record<EnquiryField, string>>;

/** Order used to move focus to the first invalid field. */
export const FIELD_ORDER: EnquiryField[] = ["name", "phone", "email", "message"];

export type EnquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: FieldErrors }
  /** Turnstile check failed. */
  | { status: "unverified" }
  /** Email could not be sent (or the server is not configured). */
  | { status: "error" }
  | { status: "sent"; firstName: string; contactBy: ContactBy };
