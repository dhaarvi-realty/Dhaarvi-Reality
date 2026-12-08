/**
 * Launch gate settings, shared by proxy.ts and the /launching page.
 * LAUNCH_AT: ISO time with offset, e.g. 2026-12-15T10:21:00+05:30.
 * Unset, invalid or in the past = no gate.
 */

/** Production hosts that are gated. *.vercel.app and localhost never are. */
export const GATED_HOSTS = new Set(["dhaarvirealty.in", "www.dhaarvirealty.in"]);

/** Response header on gated responses; /launching polls for it. */
export const GATE_HEADER = "x-launch-gate";
export const PREVIEW_COOKIE = "dhaarvi_preview";
export const PREVIEW_PARAM = "preview";
export const LAUNCH_PATH = "/launching";

/** LAUNCH_AT in epoch ms, or null when unset or not a valid ISO time with an offset. */
export function launchTime(value = process.env.LAUNCH_AT): number | null {
  if (!value) return null;
  // Require an explicit offset (Z or ±hh:mm) so the time never depends on the server's zone.
  if (!/(Z|[+-]\d{2}:?\d{2})$/.test(value.trim())) return null;
  const t = Date.parse(value);
  return Number.isNaN(t) ? null : t;
}

/** "15 December 2026, 10:21 AM IST" */
export function formatLaunch(ms: number): string {
  const date = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" }).format(ms);
  const time = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true })
    .format(ms)
    .toUpperCase()
    .replace(/\s/g, "\u00a0");
  // Non-breaking spaces keep "10:21 AM IST" on one line.
  return `${date}, ${time}\u00a0IST`;
}

/** SHA-256 hex of the preview key; the cookie stores this, never the key. */
export async function previewToken(key: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`dhaarvi-preview:${key}`));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
