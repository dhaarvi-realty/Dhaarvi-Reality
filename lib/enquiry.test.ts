import { describe, expect, it } from "vitest";
import { PROPERTY_TYPES } from "./format";
import { CONTACT_OPTIONS, DEFAULT_CONTACT, contactByOf, parseEnquiry, successLines } from "./enquiry";
import { buildEnquiryEmail } from "./enquiry-email";

const form = (fields: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ name: "Priya Sharma", phone: "98765 43210", email: "", interest: "", area: "", message: "", ...fields })) f.set(k, v);
  return f;
};
const ok = (fields: Record<string, string> = {}) => {
  const r = parseEnquiry(form(fields));
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  return r.data;
};

describe("preferred contact", () => {
  it("offers WhatsApp and Call, WhatsApp by default", () => {
    expect(CONTACT_OPTIONS.map((o) => o.label)).toEqual(["WhatsApp", "Call"]);
    expect(DEFAULT_CONTACT).toBe("whatsapp");
    expect(ok().contactBy).toBe("whatsapp");
  });
  it("keeps Call, and falls back to WhatsApp for anything else (never an error)", () => {
    expect(ok({ contactBy: "call" }).contactBy).toBe("call");
    expect(ok({ contactBy: "carrier-pigeon" }).contactBy).toBe("whatsapp");
    expect(contactByOf(form({ contactBy: "call" }))).toBe("call");
    expect(contactByOf(form({ contactBy: "x" }))).toBe("whatsapp");
  });
  it("goes into the enquiry email", () => {
    expect(buildEnquiryEmail(ok({ contactBy: "call" })).text).toContain("Preferred contact: Call");
    const mail = buildEnquiryEmail(ok());
    expect(mail.text).toContain("Preferred contact: WhatsApp");
    expect(mail.html).toContain("Preferred contact");
  });
});

describe("interest chips", () => {
  it("each chip value is accepted; 'Not sure' is empty; unknown values are dropped", () => {
    for (const t of PROPERTY_TYPES) expect(ok({ interest: t.value }).interest).toBe(t.value);
    expect(PROPERTY_TYPES.map((t) => t.label)).toEqual(["Apartment", "Villa", "Plot", "Commercial"]);
    expect(ok({ interest: "" }).interest).toBe("");
    expect(ok({ interest: "castle" }).interest).toBe("");
    expect(buildEnquiryEmail(ok()).text).toContain("Interested in: Not sure yet");
  });
});

describe("validation is unchanged", () => {
  it("name and phone are required; email and message optional but checked", () => {
    const r = parseEnquiry(form({ name: "", phone: "123", email: "nope", message: "x".repeat(2001) }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["email", "message", "name", "phone"]);
    expect(ok({ email: "", message: "" }).email).toBe("");
  });
});

describe("success message", () => {
  it("WhatsApp by default, the call version when chosen, no time promise", () => {
    expect(successLines("Priya", "whatsapp")).toEqual(["Thanks, Priya.", "Our team will reach you on WhatsApp shortly."]);
    expect(successLines("Priya", "call")).toEqual(["Thanks, Priya.", "Our team will call you shortly."]);
    expect(successLines("", "whatsapp")[0]).toBe("Thanks.");
    for (const c of ["whatsapp", "call"] as const) expect(successLines("A", c).join(" ")).not.toMatch(/\d|minute|hour|today|within/i);
  });
});
