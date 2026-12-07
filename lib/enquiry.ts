import { z } from "zod";
import { areas } from "@/content/areas";
import { PROPERTY_TYPES } from "@/lib/format";

/**
 * Enquiry form rules, shared by the browser (instant feedback) and the server
 * action (the source of truth). Phone is the main contact; email is optional.
 */

/** Name of the hidden honeypot input. Real visitors never see or fill it. */
export const HONEYPOT_FIELD = "website_confirm";
/** Field Turnstile adds to the form with its token. */
export const TURNSTILE_FIELD = "cf-turnstile-response";

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export const PHONE_ERROR = "Enter a mobile number, with country code if outside India.";
export const PHONE_HINT = "98765 43210 or +971 50 123 4567";

/**
 * Accepts a 10-digit Indian mobile (optionally with +91 / 91 / 0 and spaces)
 * or "+" with a country code and number, 8–15 digits in all.
 * Returns the E.164 form (+919876543210), or "" when it isn't valid.
 */
export function normalisePhone(raw: string): string {
  const s = raw.replace(/[\s().-]/g, "");
  const indian = s.match(/^(?:\+91|91|0)?([6-9]\d{9})$/);
  if (indian) return `+91${indian[1]}`;
  // +91 numbers must be valid Indian mobiles (handled above).
  if (/^\+[1-9]\d{7,14}$/.test(s) && !s.startsWith("+91")) return s;
  return "";
}

/** "+91 98765 43210" for Indian mobiles; other countries as entered in E.164. */
export function formatPhone(e164: string): string {
  const m = e164.match(/^\+91(\d{5})(\d{5})$/);
  return m ? `+91 ${m[1]} ${m[2]}` : e164;
}
const interestValues = PROPERTY_TYPES.map((t) => t.value);
const areaValues = areas.map((a) => a.slug);

export const enquirySchema = z.object({
  name: z
    .string()
    .transform(oneLine)
    .pipe(z.string().min(2, "Please tell us your name.").max(100, "Please shorten your name to 100 characters.")),
  // Stored in international (E.164) form, e.g. +919876543210 or +971501234567.
  phone: z
    .string()
    .transform(normalisePhone)
    .pipe(z.string().min(1, PHONE_ERROR)),
  email: z
    .string()
    .trim()
    .max(200, "That email is too long.")
    .refine((v) => v === "" || z.email().safeParse(v).success, "That email doesn't look right."),
  // Choices come from our own lists; anything else is dropped, not an error.
  interest: z.string().refine((v) => interestValues.includes(v)).catch(""),
  area: z.string().refine((v) => areaValues.includes(v)).catch(""),
  message: z.string().trim().max(2000, "Please keep your message under 2,000 characters."),
  property: z.string().trim().max(120).catch(""),
});

export type Enquiry = z.infer<typeof enquirySchema>;
export type EnquiryField = "name" | "phone" | "email" | "message";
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
  | { status: "sent"; firstName: string };

/** Plain object from the submitted form (only the fields we know). */
export function readEnquiry(form: FormData) {
  const get = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v : "";
  };
  return {
    name: get("name"),
    phone: get("phone"),
    email: get("email"),
    interest: get("interest"),
    area: get("area"),
    message: get("message"),
    property: get("property"),
  };
}

export function parseEnquiry(form: FormData) {
  const result = enquirySchema.safeParse(readEnquiry(form));
  if (result.success) return { ok: true as const, data: result.data };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as EnquiryField;
    if (FIELD_ORDER.includes(field) && !errors[field]) errors[field] = issue.message;
  }
  return { ok: false as const, errors };
}

export const firstName = (name: string) => oneLine(name).split(" ")[0] ?? "";
