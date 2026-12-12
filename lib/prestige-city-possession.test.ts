import { describe, expect, it } from "vitest";
import { properties } from "@/content/properties";
import { filterOptions, filterProperties, facetCounts } from "./filters";
import { projectDescription } from "./seo";
import { residence } from "./schema";

// Client confirmation, 12 Dec 2026: The Prestige City possession is 2027 (was 2028).
describe("The Prestige City: possession 2027 everywhere it is derived", () => {
  const p = properties.find((x) => x.slug === "the-prestige-city")!;

  it("content and overview say 2027, never 2028", () => {
    expect(p.possession).toBe("2027");
    expect(JSON.stringify(p)).not.toContain("2028");
  });

  it("meta description and JSON-LD", () => {
    expect(projectDescription(p)).toContain("Possession 2027");
    const ld = JSON.stringify(residence(p));
    expect(ld).not.toContain("2028");
  });

  it("possession filter: 2027 option with this project counted", () => {
    expect(filterOptions(properties).possession.map((o) => o.value)).toContain("2027");
    expect(filterProperties(properties, { possession: "2027" }).map((x) => x.slug)).toContain("the-prestige-city");
    expect(filterProperties(properties, { possession: "2028" }).map((x) => x.slug)).not.toContain("the-prestige-city");
    expect(facetCounts(properties, {}, "possession", ["2027"])["2027"]).toBeGreaterThanOrEqual(1);
  });
});
