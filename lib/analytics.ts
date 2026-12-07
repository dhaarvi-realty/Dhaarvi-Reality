import { sendGAEvent } from "@next/third-parties/google";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

export type AnalyticsEvent = "generate_lead" | "whatsapp_click" | "call_click";

/**
 * Sends a GA4 event (client only). No-op until NEXT_PUBLIC_GA_ID is set.
 * Never pass personal details (name, phone, email) as parameters.
 */
export function track(event: AnalyticsEvent, params: Record<string, string | undefined> = {}) {
  if (!GA_ID || typeof window === "undefined") return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
  sendGAEvent("event", event, clean);
}
