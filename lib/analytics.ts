import { sendGAEvent } from "@next/third-parties/google";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

export type AnalyticsEvent =
  | "generate_lead"
  | "whatsapp_click"
  | "call_click"
  /** { placement }: links marked data-track="instagram". */
  | "instagram_click"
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
 * The only parameters each event may carry: page areas, project names, slugs
 * and option values. Nothing a visitor types into the enquiry form (name,
 * phone, email, message) is ever a parameter; lib/analytics.test.ts checks it.
 */
export const EVENT_PARAMS = {
  generate_lead: ["form_location", "property_name"],
  whatsapp_click: ["placement", "property_name"],
  call_click: ["placement", "property_name"],
  instagram_click: ["placement"],
  search_submit: ["q", "filters", "placement"],
  search_suggestion_click: ["kind", "slug"],
  filter_change: ["filter", "value"],
} as const satisfies Record<AnalyticsEvent, readonly string[]>;

export type EventParams<E extends AnalyticsEvent> = Partial<Record<(typeof EVENT_PARAMS)[E][number], string>>;

/** True for text that could identify someone: an email address or a phone-like run of 7+ digits. */
export const looksPersonal = (v: string) => /@/.test(v) || /\d[\d\s().+-]{5,}\d/.test(v);

/**
 * The parameters actually sent: allowed keys only, empty values dropped,
 * anything that looks like an email or phone number dropped, capped at 100
 * characters (GA4's limit).
 */
export function eventParams<E extends AnalyticsEvent>(event: E, params: EventParams<E> = {}): Record<string, string> {
  const allowed: readonly string[] = EVENT_PARAMS[event];
  return Object.fromEntries(
    Object.entries(params as Record<string, string | undefined>)
      .filter((e): e is [string, string] => allowed.includes(e[0]) && typeof e[1] === "string" && e[1].trim() !== "" && !looksPersonal(e[1]))
      .map(([k, v]) => [k, v.slice(0, 100)]),
  );
}

/** Sends a GA4 event (client only). No-op until NEXT_PUBLIC_GA_ID is set. */
export function track<E extends AnalyticsEvent>(event: E, params: EventParams<E> = {}) {
  if (!GA_ID || typeof window === "undefined") return;
  sendGAEvent("event", event, eventParams(event, params));
}
