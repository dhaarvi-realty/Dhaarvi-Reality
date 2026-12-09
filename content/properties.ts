import type { ImageRef, Property, PropertyType } from "@/lib/types";

// Projects Dhaarvi represents. Facts come from the developers and RERA
// records; nothing here is estimated. Leave a field out when it isn't known
// and the site hides it (no price = "Price on request").
//
// Photos: `images` holds real project photos only; while it's empty the site
// shows the branded project card. To add photos see docs/CONTENT.md.

type Entry = Omit<Property, "floorPlans" | "amenities" | "featured" | "rera"> &
  Partial<Pick<Property, "floorPlans" | "amenities" | "featured" | "rera">>;

const project = (p: Entry): Property => ({ featured: false, rera: [], floorPlans: [], amenities: [], ...p });

/** Project photo in public/projects/<slug>/ (see docs/CONTENT.md). */
export const img = (path: string, alt: string): ImageRef => ({ src: `/projects/${path}`, alt });

export const properties: Property[] = [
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
    possession: "2028",
    status: "Under construction",
    rera: [
      { number: "P02400007209", label: "Apartments" },
      { number: "P02400006711", label: "Villas" },
    ],
    featured: true,
    order: 1,
    overview: "A lakefront township by Prestige Group in Budvel, Rajendra Nagar, with 2–4 BHK apartments and villas. Under construction, with possession in 2028.",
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
    configuration: "3, 4 BHK",
    bhk: [3, 4],
    possession: "2030",
    status: "Under construction",
    rera: [{ number: "P02400009910" }],
    featured: true,
    order: 4,
    overview: "3 and 4 BHK apartments by Godrej Properties in Gaganpahad, Rajendra Nagar. Under construction, with possession in 2030.",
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
    order: 10,
    overview: "2 and 3 BHK apartments by Vaishnaoi Group in Mamidipally, from 1,303 to 2,113 sq.ft. Under construction, with possession in 2030.",
  }),
];

export const featuredProperties = properties
  .filter((p) => p.featured)
  .sort((a, b) => a.order - b.order)
  .slice(0, 4);

export const propertyBySlug = (slug: string) => properties.find((p) => p.slug === slug);

/** All types a property counts as (main type first). */
export const typesOf = (p: Property): PropertyType[] => [p.type, ...(p.alsoTypes ?? [])];

/** First real photo, or undefined (then the branded project card is shown). */
export const coverOf = (p: Property): ImageRef | undefined => p.images?.[0];

/** Same type or same area, up to 3, never the property itself. Same-area matches first. */
export function similarProperties(p: Property, limit = 3): Property[] {
  return properties
    .filter((o) => o.slug !== p.slug && (typesOf(o).some((t) => typesOf(p).includes(t)) || o.area === p.area))
    .sort((a, b) => Number(b.area === p.area) - Number(a.area === p.area) || a.order - b.order)
    .slice(0, limit);
}

export const countByType = (type: PropertyType) => properties.filter((p) => typesOf(p).includes(type)).length;
export const countByArea = (slug: string) => properties.filter((p) => p.area === slug).length;
export const countByDeveloper = (slug: string) => properties.filter((p) => p.developer === slug).length;
