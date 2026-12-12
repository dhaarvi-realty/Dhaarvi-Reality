import type { ImageRef, Property, PropertyType } from "@/lib/types";

// Projects Dhaarvi represents. Facts come from the developers and RERA
// records; nothing here is estimated. Leave a field out when it isn't known
// and the site hides it (no price = "Price on request").
//
// Images: `images` holds the developer's own renders (`render()`, labelled
// "Artist's impression") or real photos (`img()`); every file's source is in
// content/credits.ts. Never a stock photo. While it's empty the site shows the
// branded project card. To add images see docs/CONTENT.md.

/** Omit that keeps the apartment/villa vs plot/commercial split of Property. */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type Defaulted = "floorPlans" | "amenities" | "featured" | "rera" | "configuration" | "bhk";
export type Entry = DistributiveOmit<Property, Defaulted> & Partial<Pick<Property, Defaulted>>;

/** A listing with the empty defaults filled in. */
export const project = (p: Entry): Property => ({ featured: false, rera: [], floorPlans: [], amenities: [], configuration: "", bhk: [], ...p }) as Property;

/** Project photo in public/projects/<slug>/ (see docs/CONTENT.md). */
export const img = (path: string, alt: string): ImageRef => ({ src: `/projects/${path}`, alt });

/** A developer's render in public/projects/<slug>/: shown with an "Artist's impression" label. */
export const render = (path: string, alt: string): ImageRef => ({ ...img(path, alt), imageKind: "render" });
/** Marked by the developer as AI-generated / for representational purposes. Prefer a render when one exists. */
export const representational = (path: string, alt: string): ImageRef => ({ ...img(path, alt), imageKind: "representational" });

/** Real listings: the only ones a production build contains. */
const listed: Property[] = [
  project({
    slug: "the-prestige-city",
    name: "The Prestige City",
    type: "Apartment",
    alsoTypes: ["Villa"],
    developer: "prestige-group",
    area: "rajendra-nagar",
    locality: "Budvel",
    configuration: "2–4 BHK apartments; villas",
    bhk: [2, 3, 4],
    // 2027 (was 2028): client confirmation, 12 Dec 2026.
    possession: "2027",
    status: "Under construction",
    rera: [
      { number: "P02400007209", label: "Apartments" },
      { number: "P02400006711", label: "Villas" },
    ],
    featured: true,
    images: [
      render("the-prestige-city/1.webp", "Towers and clubhouses beside the lake at The Prestige City"),
      render("the-prestige-city/2.webp", "Aerial view of The Prestige City's towers and villa rows"),
      render("the-prestige-city/3.webp", "The Prestige City from above, beside the lake"),
      render("the-prestige-city/4.webp", "Clubhouse in front of the towers at The Prestige City"),
      render("the-prestige-city/5.webp", "Tree-lined walk between the towers at The Prestige City"),
    ],
    order: 1,
    overview: "A lakefront township by Prestige Group in Budvel, Rajendra Nagar, with 2–4 BHK apartments and villas. Under construction, with possession in 2027.",
  }),
  project({
    slug: "prestige-spring-heights",
    name: "Prestige Spring Heights",
    type: "Apartment",
    developer: "prestige-group",
    area: "rajendra-nagar",
    locality: "Budvel, Manasa Hills",
    configuration: "3, 4 BHK",
    bhk: [3, 4],
    areaSqft: { min: 1571, max: 3233 },
    possession: "2030",
    status: "Under construction",
    rera: [{ number: "P02400009416" }],
    // Official images are only 820px wide: good for cards, too small for the property page.
    cardImage: render("prestige-spring-heights/card.webp", "Prestige Spring Heights towers beside a landscaped boulevard"),
    order: 2,
    overview: "3 and 4 BHK apartments by Prestige Group at Manasa Hills, Budvel, from 1,571 to 3,233 sq.ft. Under construction, with possession in 2030.",
  }),
  project({
    slug: "prestige-golden-grove",
    name: "Prestige Golden Grove",
    type: "Apartment",
    developer: "prestige-group",
    area: "kollur",
    locality: "Velimela, near ORR Exit 2",
    configuration: "2, 3, 4 BHK",
    bhk: [2, 3, 4],
    areaSqft: { min: 1169, max: 3013 },
    possession: "2031",
    status: "Under construction",
    featured: true,
    images: [
      render("prestige-golden-grove/1.webp", "Prestige Golden Grove towers at dusk"),
      render("prestige-golden-grove/2.webp", "Clubhouse, pools and courts from above at Prestige Golden Grove"),
      render("prestige-golden-grove/3.webp", "Pool deck with sunken seating at Prestige Golden Grove"),
      render("prestige-golden-grove/4.webp", "Clubhouse and pool at dusk, Prestige Golden Grove"),
      render("prestige-golden-grove/5.webp", "Clubhouse entrance beneath the skywalk at Prestige Golden Grove"),
    ],
    order: 3,
    overview: "2, 3 and 4 BHK apartments by Prestige Group in Velimela, near ORR Exit 2, from 1,169 to 3,013 sq.ft. Under construction, with possession in 2031.",
  }),
  project({
    slug: "godrej-regal-pavilion",
    name: "Godrej Regal Pavilion",
    type: "Apartment",
    developer: "godrej-properties",
    area: "rajendra-nagar",
    locality: "Gaganpahad",
    // Configuration and possession from Godrej's official project page.
    // No brochure yet, so it keeps the branded card.
    configuration: "2, 3, 4 BHK",
    bhk: [2, 3, 4],
    possession: "July 2030",
    status: "Under construction",
    rera: [{ number: "P02400009910" }],
    order: 4,
    overview: "2, 3 and 4 BHK apartments by Godrej Properties in Gaganpahad, Rajendra Nagar. Under construction, with possession in July 2030.",
  }),
  project({
    slug: "godrej-epoque",
    name: "Godrej Epoque",
    type: "Apartment",
    developer: "godrej-properties",
    area: "kokapet",
    locality: "Neopolis",
    configuration: "3, 3.5, 4 BHK",
    bhk: [3, 3.5, 4],
    status: "New launch",
    // RERA from the official Godrej brochure (Epoque_Flipchart, page 1), supplied by the client.
    rera: [{ number: "P02400011291" }],
    // From the official brochure, which marks its images "AI generated image used for
    // representational purposes only" (page 1): shown as "Representational image".
    // Cover: the only image showing the building (clubhouse with the tower behind).
    // No dining or people-led scenes (rooftop terrace, staircase) are used.
    images: [
      representational("godrej-epoque/2.webp", "Glass-fronted clubhouse beside the Godrej Epoque tower at dusk"),
      representational("godrej-epoque/3.webp", "Arrival driveway at the tower entrance, lit at dusk"),
      representational("godrej-epoque/4.webp", "Children's play area with the towers behind"),
    ],
    order: 5,
    overview: "3, 3.5 and 4 BHK apartments by Godrej Properties in Neopolis, Kokapet. A new launch.",
  }),
  project({
    slug: "godrej-brooklyn-avenue",
    name: "Godrej Brooklyn Avenue",
    type: "Apartment",
    developer: "godrej-properties",
    area: "kukatpally",
    locality: "KPHB Phase 4",
    configuration: "3, 4 BHK",
    bhk: [3, 4],
    possession: "2031",
    status: "New launch",
    rera: [{ number: "P02200010981" }],
    // From the official brochure (RERA P02200010981): pages marked "Artistic impression".
    images: [
      render("godrej-brooklyn-avenue/1.webp", "Godrej Brooklyn Avenue's towers rising above trees in morning light"),
      render("godrej-brooklyn-avenue/2.webp", "Tree-lined pocket garden walkway between the towers"),
      render("godrej-brooklyn-avenue/3.webp", "Children's play area with a Brooklyn Bridge themed climbing frame"),
      render("godrej-brooklyn-avenue/4.webp", "Landscaped podium with a skating path and play area"),
      render("godrej-brooklyn-avenue/5.webp", "Home theatre room with tiered lounge seating"),
    ],
    order: 6,
    overview: "3 and 4 BHK apartments by Godrej Properties in KPHB Phase 4, Kukatpally. A new launch, with possession in 2031.",
  }),
  project({
    slug: "sonthalia-ecorise-by-sreenivasa",
    name: "Sonthalia Ecorise by Sreenivasa",
    type: "Apartment",
    developer: "sreenivasa-constructions",
    area: "rajendra-nagar",
    locality: "Gaganpahad",
    configuration: "3, 4 BHK",
    bhk: [3, 4],
    areaSqft: { min: 2250, max: 4695 },
    possession: "2031",
    status: "New launch",
    rera: [{ number: "P02400010642" }],
    images: [
      render("sonthalia-ecorise-by-sreenivasa/1.webp", "Sonthalia Ecorise towers at sunset beside the road"),
      render("sonthalia-ecorise-by-sreenivasa/2.webp", "Clubhouse at Sonthalia Ecorise"),
      render("sonthalia-ecorise-by-sreenivasa/3.webp", "Shared workspace from above, Sonthalia Ecorise"),
    ],
    order: 7,
    overview: "3 and 4 BHK apartments by Sreenivasa Constructions in Gaganpahad, Rajendra Nagar, from 2,250 to 4,695 sq.ft. A new launch, with possession in 2031.",
  }),
  project({
    slug: "brigade-barcelona",
    name: "Brigade Barcelona",
    type: "Apartment",
    developer: "brigade-group",
    area: "kokapet",
    locality: "Neopolis",
    configuration: "3, 3.5, 4 BHK",
    bhk: [3, 3.5, 4],
    possession: "2031",
    status: "New launch",
    rera: [{ number: "P02400011156" }],
    featured: true,
    images: [
      render("brigade-barcelona/1.webp", "Brigade Barcelona's tower rising above greenery"),
      render("brigade-barcelona/2.webp", "Landscaped garden paths and fire-pit pavilion at Brigade Barcelona"),
      render("brigade-barcelona/3.webp", "Rooftop pool at sunset, Brigade Barcelona"),
      render("brigade-barcelona/4.webp", "Deep planted balcony at Brigade Barcelona"),
      render("brigade-barcelona/5.webp", "Brick and stone façade under a banyan tree at Brigade Barcelona"),
    ],
    order: 8,
    overview: "3, 3.5 and 4 BHK apartments by Brigade Group in Neopolis, Kokapet. A new launch, with possession in 2031.",
  }),
  project({
    slug: "vaishnaoi-southwoods",
    name: "Vaishnaoi Southwoods",
    type: "Villa",
    developer: "vaishnaoi-group",
    area: "mamidipally",
    locality: "Shamshabad–Mamidipally Road",
    configuration: "4, 5 BHK",
    bhk: [4, 5],
    status: "Under construction",
    rera: [{ number: "P02400008419" }],
    featured: true,
    images: [
      render("vaishnaoi-southwoods/1.webp", "Aerial view of the villa community at Vaishnaoi Southwoods"),
      render("vaishnaoi-southwoods/2.webp", "Clubhouse at dusk, Vaishnaoi Southwoods"),
      render("vaishnaoi-southwoods/3.webp", "Central park between villa streets at Vaishnaoi Southwoods"),
    ],
    order: 9,
    overview: "4 and 5 BHK villas by Vaishnaoi Group on the Shamshabad–Mamidipally Road. Under construction.",
  }),
  project({
    slug: "vaishnaoi-garuda",
    name: "Vaishnaoi Garuda",
    type: "Apartment",
    developer: "vaishnaoi-group",
    area: "mamidipally",
    locality: "Mamidipally",
    configuration: "2, 3 BHK",
    bhk: [2, 3],
    areaSqft: { min: 1303, max: 2113 },
    possession: "2030",
    status: "Under construction",
    rera: [{ number: "P02400009380" }],
    images: [
      render("vaishnaoi-garuda/1.webp", "Vaishnaoi Garuda's towers across a lawn"),
      render("vaishnaoi-garuda/2.webp", "Football pitch and basketball court from above, Vaishnaoi Garuda"),
      render("vaishnaoi-garuda/3.webp", "Shaded social seating beneath the towers at Vaishnaoi Garuda"),
      render("vaishnaoi-garuda/4.webp", "Community plaza at Vaishnaoi Garuda"),
      render("vaishnaoi-garuda/5.webp", "Clubhouse frontage on the road, Vaishnaoi Garuda"),
    ],
    order: 10,
    overview: "2 and 3 BHK apartments by Vaishnaoi Group in Mamidipally, from 1,303 to 2,113 sq.ft. Under construction, with possession in 2030.",
  }),
];

/**
 * Every listing on the site. In `npm run dev` only, the clearly marked
 * samples in content/properties.sample.ts are added, so the plot and
 * commercial layouts can be reviewed before real listings exist.
 * `process.env.NODE_ENV` is inlined at build time, so a production build
 * drops this branch and never includes the sample file
 * (scripts/check-content.mjs verifies it).
 */
export const properties: Property[] =
  process.env.NODE_ENV === "development"
    ? [
        ...listed,
        // eslint-disable-next-line @typescript-eslint/no-require-imports -- dev-only, dropped from production builds (see above)
        ...(require("./properties.sample") as typeof import("./properties.sample")).sampleProperties,
      ]
    : listed;

/**
 * Homepage Featured rows: `featured` projects that have a real cover image
 * (a project on the branded card or a card-only image is skipped automatically).
 */
export const featuredProperties = properties
  .filter((p) => p.featured && !!p.images?.[0])
  .sort((a, b) => a.order - b.order)
  .slice(0, 4);

export const propertyBySlug = (slug: string) => properties.find((p) => p.slug === slug);

/** All types a property counts as (main type first). */
export const typesOf = (p: Property): PropertyType[] => [p.type, ...(p.alsoTypes ?? [])];

/** First real photo, or undefined (then the branded project card is shown). */
export const coverOf = (p: Property): ImageRef | undefined => p.images?.[0];

/** What a listing card shows: the cover, else the card-only image. */
export const cardCoverOf = (p: Property): ImageRef | undefined => coverOf(p) ?? p.cardImage;

/**
 * Same type or same area, up to 3, never the property itself. Same-area
 * matches first. Plots and commercial spaces only suggest their own type.
 */
export function similarProperties(p: Property, limit = 3): Property[] {
  const own = p.type === "Plot" || p.type === "Commercial";
  return properties
    .filter((o) => o.slug !== p.slug && (own ? o.type === p.type : typesOf(o).some((t) => typesOf(p).includes(t)) || o.area === p.area))
    .sort((a, b) => Number(b.area === p.area) - Number(a.area === p.area) || a.order - b.order)
    .slice(0, limit);
}

export const countByType = (type: PropertyType) => properties.filter((p) => typesOf(p).includes(type)).length;
export const countByArea = (slug: string) => properties.filter((p) => p.area === slug).length;
export const countByDeveloper = (slug: string) => properties.filter((p) => p.developer === slug).length;
