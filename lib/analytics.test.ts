import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ANALYTICS_DISCLOSURE, GA_OPT_OUT_URL } from "./legal";

const sendGAEvent = vi.fn();
vi.mock("@next/third-parties/google", () => ({ sendGAEvent: (...a: unknown[]) => sendGAEvent(...a) }));

/** Load lib/analytics with GA switched on (GA_ID is read when the module loads). */
async function withGA() {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GA_ID", "G-TEST123");
  vi.stubGlobal("window", {});
  return import("./analytics");
}

afterEach(() => {
  sendGAEvent.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const PERSONAL = { name: "Asha Rao", phone: "+91 98765 43210", email: "asha@example.com", message: "Call me after 6pm on 9876543210", note: "x" };
const FORM_FIELDS = /\b(name|phone|email|message|note|whatsapp|contact_?by)\b/i;

describe("GA events never carry personal details", () => {
  it("sends only the allowed parameters for each event", async () => {
    const { track } = await withGA();
    track("generate_lead", { form_location: "contact", property_name: "The Prestige City", ...PERSONAL } as never);
    expect(sendGAEvent).toHaveBeenCalledWith("event", "generate_lead", { form_location: "contact", property_name: "The Prestige City" });
  });

  it("drops values that look like a phone number or email, whatever the key", async () => {
    const { track } = await withGA();
    track("search_submit", { q: "9876543210", placement: "quick_search" });
    track("search_submit", { q: "asha@example.com", placement: "search_bar" });
    track("search_submit", { q: "+91 98765-43210", filters: "area=kokapet", placement: "properties" });
    track("whatsapp_click", { placement: "+919581588858" });
    expect(sendGAEvent.mock.calls.map((c) => c[2])).toEqual([
      { placement: "quick_search" },
      { placement: "search_bar" },
      { filters: "area=kokapet", placement: "properties" },
      {},
    ]);
  });

  it("keeps the real, non-personal values the site sends", async () => {
    const { eventParams } = await withGA();
    expect(eventParams("filter_change", { filter: "budget", value: "rent-1l-2l" })).toEqual({ filter: "budget", value: "rent-1l-2l" });
    expect(eventParams("filter_change", { filter: "possession", value: "2027" })).toEqual({ filter: "possession", value: "2027" });
    expect(eventParams("search_submit", { q: "3 bhk kokapet", filters: "budget=2-5,beds=3" })).toEqual({ q: "3 bhk kokapet", filters: "budget=2-5,beds=3" });
    expect(eventParams("search_suggestion_click", { kind: "property", slug: "the-prestige-city" })).toEqual({ kind: "property", slug: "the-prestige-city" });
  });

  it("no allowed parameter is a form field", async () => {
    const { EVENT_PARAMS } = await withGA();
    for (const keys of Object.values(EVENT_PARAMS)) for (const k of keys) expect(k).not.toMatch(FORM_FIELDS);
  });

  it("sends nothing while GA is off", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "");
    vi.stubGlobal("window", {});
    const { track } = await import("./analytics");
    track("generate_lead", { form_location: "home" });
    expect(sendGAEvent).not.toHaveBeenCalled();
  });

  it("every track() call in the source passes only allowed, non-form keys", async () => {
    const { EVENT_PARAMS } = await withGA();
    const files: string[] = [];
    const walk = (d: string) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.tsx?$/.test(f) && !f.endsWith(".test.ts")) files.push(p);
      }
    };
    ["app", "components", "lib"].forEach(walk);
    let calls = 0;
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/\btrack\(\s*("(\w+)"|\w+)\s*,\s*\{([^}]*)\}/g)) {
        calls++;
        const keys = [...m[3].matchAll(/(\w+)\s*:/g)].map((k) => k[1]);
        const allowed: readonly string[] = m[2] ? EVENT_PARAMS[m[2] as keyof typeof EVENT_PARAMS] : [...new Set(Object.values(EVENT_PARAMS).flat())];
        for (const k of keys) {
          expect(allowed, `${f}: ${k}`).toContain(k);
          expect(k, f).not.toMatch(FORM_FIELDS);
        }
        // Values come from props, slugs, option values or analyticsQuery(), never form state.
        expect(m[3], f).not.toMatch(/\b(fields|form|values|data)\.(name|phone|email|message|note)\b/);
      }
    }
    expect(calls).toBeGreaterThanOrEqual(7);
  });
});

describe("Privacy page: analytics disclosure", () => {
  const privacy = readFileSync("app/(site)/privacy/page.tsx", "utf8");
  const text = Object.values(ANALYTICS_DISCLOSURE).join(" ");

  it("names Google Analytics, its cookies and what is never sent", () => {
    expect(text).toContain("Google Analytics 4");
    expect(text).toMatch(/cookies/);
    expect(text).toContain("_ga");
    expect(text).toMatch(/never includes your name, phone number, email or message/);
  });

  it("explains how to opt out, with Google's opt-out add-on link", () => {
    expect(GA_OPT_OUT_URL).toBe("https://tools.google.com/dlpage/gaoptout");
    expect(text).toMatch(/opt out/);
    expect(text).toMatch(/block or delete cookies/);
    for (const k of ["what", "cookies", "events", "optOut", "optOutLink"]) expect(privacy).toContain(`GA.${k}`);
    expect(privacy).toContain("href={GA_OPT_OUT_URL}");
  });

  it("no longer says analytics is optional or switched off", () => {
    expect(privacy).not.toMatch(/when it's switched on|If analytics is switched on/);
  });
});
