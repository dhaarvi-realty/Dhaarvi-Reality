"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { buildEnquiryEmail } from "@/lib/enquiry-email";
import { HONEYPOT_FIELD, TURNSTILE_FIELD, contactByOf, firstName, parseEnquiry, type Enquiry, type EnquiryState } from "@/lib/enquiry";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Enquiry form server action: honeypot → zod → Turnstile → Resend.
 * Never reports success unless Resend accepted the email (the honeypot aside).
 */
export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Bots that fill the hidden field get a quiet "success" and nothing is sent.
  const trap = form.get(HONEYPOT_FIELD);
  if (typeof trap === "string" && trap.trim() !== "") {
    return { status: "sent", firstName: firstName(String(form.get("name") ?? "")), contactBy: contactByOf(form) };
  }

  const parsed = parseEnquiry(form);
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors };

  const token = form.get(TURNSTILE_FIELD);
  const verified = await verifyTurnstile(typeof token === "string" ? token : "");
  if (verified === "config") return { status: "error" };
  if (!verified) return { status: "unverified" };

  const sent = await sendEmail(parsed.data);
  return sent ? { status: "sent", firstName: firstName(parsed.data.name), contactBy: parsed.data.contactBy } : { status: "error" };
}

/** true / false, or "config" when the secret key is missing. */
async function verifyTurnstile(token: string): Promise<boolean | "config"> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error("[enquiry] TURNSTILE_SECRET_KEY is not set");
    return "config";
  }
  if (!token || token.length > 2048) return false;

  const h = await headers();
  const remoteip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || undefined;

  try {
    const res = await fetch(SITEVERIFY, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret, response: token, remoteip, idempotency_key: crypto.randomUUID() }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) console.warn("[enquiry] Turnstile rejected:", data["error-codes"]?.join(", ") || res.status);
    return data.success === true;
  } catch (err) {
    console.error("[enquiry] Turnstile verification failed", err);
    return false;
  }
}

async function sendEmail(e: Enquiry): Promise<boolean> {
  const { RESEND_API_KEY: apiKey, ENQUIRY_TO: to, ENQUIRY_FROM: from } = process.env;
  if (!apiKey || !to || !from) {
    console.error("[enquiry] Email not configured: set RESEND_API_KEY, ENQUIRY_TO and ENQUIRY_FROM");
    return false;
  }

  const { subject, text, html } = buildEnquiryEmail(e);

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: from.includes("<") ? from : `Dhaarvi Realty website <${from}>`,
      to: to.split(",").map((s) => s.trim()).filter(Boolean),
      subject,
      text,
      html,
      ...(e.email ? { replyTo: e.email } : {}),
    });
    if (error) {
      console.error("[enquiry] Resend error:", error.name, error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[enquiry] Resend request failed", err);
    return false;
  }
}
