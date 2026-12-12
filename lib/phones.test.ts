import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { settings } from "@/content/settings";
import { properties } from "@/content/properties";
import { whatsappMessage } from "./category";
import { secondaryPhone, telHref, whatsappHref } from "./whatsapp";
import { realEstateAgent } from "./schema";

const SECONDARY_DIGITS = "919160304234";

describe("Phone numbers: main for calls and WhatsApp, secondary for calls only", () => {
  it("main number unchanged; every WhatsApp link uses it", () => {
    expect(settings.phone).toBe("+91 95815 88858");
    expect(settings.whatsapp).toBe("919581588858");
    expect(whatsappHref()).toMatch(/^https:\/\/wa\.me\/919581588858\?/);
    for (const p of properties) expect(whatsappHref(whatsappMessage(p))).toMatch(/^https:\/\/wa\.me\/919581588858\?/);
  });

  it("secondary number: tel: link and text only", () => {
    expect(settings.phoneSecondary).toBe("+91 91603 04234");
    expect(secondaryPhone()).toEqual({ label: "+91 91603 04234", href: "tel:+919160304234" });
    expect(telHref()).toBe("tel:+919581588858");
  });

  it("the secondary number never appears in a wa.me link anywhere in the source", () => {
    const files: string[] = [];
    const walk = (d: string) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx|mjs)$/.test(f) && !f.endsWith(".test.ts")) files.push(p);
      }
    };
    ["app", "components", "lib", "content"].forEach(walk);
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(new RegExp(`wa\\.me/[^"'\\s]*${SECONDARY_DIGITS}`));
      expect(src, f).not.toMatch(/whatsapp[^\n]*phoneSecondary|phoneSecondary[^\n]*whatsapp/i);
    }
  });

  it("JSON-LD: main telephone, and a ContactPoint for each call number", () => {
    const agent = realEstateAgent() as unknown as { telephone: string; contactPoint: { telephone: string }[] };
    expect(agent.telephone).toBe("+919581588858");
    expect(agent.contactPoint.map((c) => c.telephone)).toEqual(["+919581588858", "+919160304234"]);
    expect(JSON.stringify(agent)).not.toContain("wa.me");
  });
});
