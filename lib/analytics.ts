import { sendGAEvent } from "@next/third-parties/google";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

export type AnalyticsEvent =
  | "generate_lead"
  | "whatsapp_click"
  | "call_click"
  /** { q, filters }: q passes through analyticsQuery() (lib/search.ts), filters is "area=kokapet,type=villa". */
  | "search_submit"
  /** { kind, slug } */
  | "search_suggestion_click"
  /** { filter, value }: slugs and option values only. */
  | "filter_change";

/** "area=kokapet,type=villa" from a filters object, for event parameters. */
export function filtersParam(filters: Record<string, string | undefined>): string | undefined {
  const parts = Object.entries(filters)
    .filter(([k, v]) => v && k !== "q")
    .map(([k, v]) => `${k}=${v}`);
  return parts.length ? parts.join(",") : undefined;
}

/**
 * Sends a GA4 event (client only). No-op until NEXT_PUBLIC_GA_ID is set.
 * Never pass personal details (name, phone, email) as parameters.
 */
export function track(event: AnalyticsEvent, params: Record<string, string | undefined> = {}) {
  if (!GA_ID || typeof window === "undefined") return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
  sendGAEvent("event", event, clean);
}
