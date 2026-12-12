import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The server action's collaborators: request headers and Resend.
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }) }));
const resendSend = vi.fn(async () => ({ error: null }));
vi.mock("resend", () => ({ Resend: class { emails = { send: resendSend }; } }));

const { sendEnquiry } = await import("@/app/actions/enquiry");
const { TURNSTILE_FIELD, HONEYPOT_FIELD } = await import("./enquiry");

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const SECRET = "test-secret-not-real";

function form(extra: Record<string, string> = {}) {
  const f = new FormData();
  for (const [k, v] of Object.entries({ name: "Asha Rao", phone: "98765 43210", contactBy: "whatsapp", [TURNSTILE_FIELD]: "token-123", ...extra })) f.set(k, v);
  return f;
}

const fetchMock = vi.fn();
const answer = (body: object) => fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } }));

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("TURNSTILE_SECRET_KEY", SECRET);
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("ENQUIRY_TO", "team@example.invalid");
  vi.stubEnv("ENQUIRY_FROM", "site@example.invalid");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
  resendSend.mockClear();
});

describe("sendEnquiry: Turnstile siteverify", () => {
  it("calls siteverify with the secret, the token and the visitor IP, then sends the email", async () => {
    answer({ success: true });
    const state = await sendEnquiry({ status: "idle" }, form());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(SITEVERIFY);
    expect(init.method).toBe("POST");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({ secret: SECRET, response: "token-123", remoteip: "203.0.113.7" });
    expect(typeof body.idempotency_key).toBe("string");
    expect(resendSend).toHaveBeenCalledTimes(1);
    expect(state).toEqual({ status: "sent", firstName: "Asha", contactBy: "whatsapp" });
  });

  it("rejected token: no email, 'unverified', logs only Cloudflare's error codes", async () => {
    answer({ success: false, "error-codes": ["invalid-input-response", "timeout-or-duplicate"] });
    const state = await sendEnquiry({ status: "idle" }, form());
    expect(state).toEqual({ status: "unverified" });
    expect(resendSend).not.toHaveBeenCalled();
    const logged = vi.mocked(console.warn).mock.calls.flat().join(" ");
    expect(logged).toContain("invalid-input-response, timeout-or-duplicate");
    for (const secretOrPersonal of [SECRET, "token-123", "Asha", "98765", "203.0.113.7"]) expect(logged).not.toContain(secretOrPersonal);
  });

  it("missing token: never trusted, no email (siteverify still not needed)", async () => {
    const state = await sendEnquiry({ status: "idle" }, form({ [TURNSTILE_FIELD]: "" }));
    expect(state).toEqual({ status: "unverified" });
    expect(resendSend).not.toHaveBeenCalled();
  });

  it("missing secret: fails closed with the friendly error (WhatsApp fallback), nothing sent", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    const state = await sendEnquiry({ status: "idle" }, form());
    expect(state).toEqual({ status: "error" });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(resendSend).not.toHaveBeenCalled();
  });

  it("siteverify unreachable: fails closed, nothing sent", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    const state = await sendEnquiry({ status: "idle" }, form());
    expect(state).toEqual({ status: "unverified" });
    expect(resendSend).not.toHaveBeenCalled();
  });

  it("honeypot unchanged: quiet success, no siteverify, no email", async () => {
    const state = await sendEnquiry({ status: "idle" }, form({ [HONEYPOT_FIELD]: "bot" }));
    expect(state.status).toBe("sent");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(resendSend).not.toHaveBeenCalled();
  });
});
