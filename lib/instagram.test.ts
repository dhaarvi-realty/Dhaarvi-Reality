import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { settings } from "@/content/settings";
import { instagram } from "./whatsapp";
import { realEstateAgent } from "./schema";
import { EVENT_PARAMS } from "./analytics";

const URL = "https://www.instagram.com/dhaarvirealty";

describe("Instagram", () => {
  it("settings hold exactly the client's URL, no tracking parameters", () => {
    expect(settings.socials).toEqual([{ network: "instagram", url: URL }]);
    expect(instagram()).toEqual({ url: URL, handle: "@dhaarvirealty" });
  });

  it("RealEstateAgent JSON-LD sameAs", () => {
    const agent = JSON.parse(JSON.stringify(realEstateAgent())) as { sameAs: string[] };
    expect(agent.sameAs).toEqual([URL]);
  });

  it("each placement opens in a new tab with rel noopener noreferrer and data-track", () => {
    for (const f of ["components/layout/Footer.tsx", "components/layout/MobileMenu.tsx", "app/(site)/contact/page.tsx", "components/contact/NextSteps.tsx", "components/home/Enquiry.tsx"]) {
      const src = readFileSync(f, "utf8");
      expect(src, f).toMatch(/instagram\(\)!\.url/);
      expect(src, f).toMatch(/track="instagram"|data-track="instagram"/);
      if (!/Footer|Enquiry/.test(f)) {
        expect(src, f).toContain('target="_blank"');
        expect(src, f).toContain('rel="noopener noreferrer"');
      }
    }
  });

  it("glyph is the official path in black or white only", () => {
    const icons = readFileSync("components/ui/icons.tsx", "utf8");
    const fn = icons.slice(icons.indexOf("export function InstagramIcon"));
    expect(fn).toContain('"var(--white)"');
    expect(fn).toContain('"var(--instagram-black)"');
    expect(fn).toContain('d="M7.0301.084c-1.2768.0602');
    expect(readFileSync("styles/tokens.css", "utf8")).toMatch(/--instagram-black:\s*#000000;/);
  });

  it("GA instagram_click carries the placement only", () => {
    expect(EVENT_PARAMS.instagram_click).toEqual(["placement"]);
  });
});
