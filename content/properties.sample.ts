import type { ImageRef, Property } from "@/lib/types";

/**
 * DEV ONLY: clearly fake plot and commercial listings for design review.
 *
 * Added to `properties` by content/properties.ts only when
 * NODE_ENV === "development". Production builds never include this file:
 * scripts/check-content.mjs fails the build check if any of this text
 * reaches the build output. Every figure, name and number here is made up.
 * Never copy anything from this file into content/properties.ts.
 *
 * One listing of each category has every field (to test the full layout)
 * and one has almost nothing (to test hidden rows and "… on request").
 * No photos: they show the branded card, as real listings do until real
 * site photos or the developer's layout plan arrive.
 */

/** Badge on every sample card and page (kept here so it never ships). */
export const SAMPLE_LISTING_BADGE = "SAMPLE · dev only";

/** A schematic plot grid, drawn here (so it never ships), to test the layout-plan lightbox. Colours: olive, linen, sand, espresso (styles/tokens.css). */
const samplePlanSvg = (() => {
  const cells: string[] = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 8; c++) cells.push(`<rect x="${60 + c * 110}" y="${r < 2 ? 60 + r * 130 : 380 + (r - 2) * 130}" width="100" height="120" fill="none" stroke="#3E4A42" stroke-width="2"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700" viewBox="0 0 1000 700"><rect width="1000" height="700" fill="#FAF7F2"/>${cells.join("")}<rect x="40" y="320" width="920" height="50" fill="#EFE6D8"/><text x="500" y="352" font-family="Arial" font-size="20" text-anchor="middle" fill="#2F2A26">SAMPLE layout plan (not a real layout)</text></svg>`;
})();
const samplePlan: ImageRef = {
  src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(samplePlanSvg)}`,
  alt: "SAMPLE layout plan: a schematic grid of plots either side of a road",
};

const base = { featured: false, floorPlans: [], amenities: [], rera: [], configuration: "", bhk: [], devSample: SAMPLE_LISTING_BADGE };

export const sampleProperties: Property[] = [
  {
    ...base,
    slug: "sample-plot-layout-a",
    name: "SAMPLE Plot Layout A",
    type: "Plot",
    area: "kollur",
    locality: "Sample locality",
    status: "New launch",
    priceMin: 6_000_000,
    priceMax: 12_000_000,
    plot: {
      layoutName: "SAMPLE Layout A",
      plotSizeSqYd: { min: 150, max: 300 },
      facing: ["East", "North"],
      extentAcres: 12,
      approvals: [{ authority: "HMDA", number: "SAMPLE-0000" }],
      pricePerSqYd: 40_000,
      layoutPlan: samplePlan,
    },
    rera: [{ number: "SAMPLE-RERA-0000" }],
    amenities: ["SAMPLE 40 ft roads", "SAMPLE compound wall", "SAMPLE avenue plantation", "SAMPLE underground drainage"],
    location: { lat: 17.385, lng: 78.4867 },
    order: 101,
    overview: "SAMPLE listing for design review only: every figure on this page is made up. A plotted layout with the sizes, facing, approval and RERA rows filled in.",
  },
  {
    ...base,
    slug: "sample-plot-layout-b",
    name: "SAMPLE Plot Layout B",
    type: "Plot",
    area: "mamidipally",
    locality: "Sample locality",
    order: 102,
    overview: "SAMPLE listing for design review only, with almost no details, to check that empty rows hide and the price reads “Price on request”.",
  },
  {
    ...base,
    slug: "sample-commercial-space-a",
    name: "SAMPLE Commercial Space A",
    type: "Commercial",
    listing: "rent",
    area: "kokapet",
    locality: "Sample locality",
    areaSqft: { min: 2_400, max: 2_400 },
    commercial: {
      spaceType: "office",
      rentPerMonth: 120_000,
      deposit: 720_000,
      maintenance: 12_000,
      floor: "3rd of 8",
      fitOut: "warm shell",
      parking: "2 covered car parks",
      availableFrom: "January 2027",
      lockInMonths: 36,
    },
    location: { lat: 17.385, lng: 78.4867 },
    order: 103,
    overview: "SAMPLE listing for design review only: every figure on this page is made up. An office for rent with every lease term filled in.",
  },
  {
    ...base,
    slug: "sample-commercial-space-b",
    name: "SAMPLE Commercial Space B",
    type: "Commercial",
    listing: "rent",
    area: "kukatpally",
    locality: "Sample locality",
    commercial: { spaceType: "shop" },
    order: 104,
    overview: "SAMPLE listing for design review only, with almost no details, to check that empty lease rows hide and the rent reads “Rent on request”.",
  },
];
