import type { Area } from "@/lib/types";

// Areas Dhaarvi covers in Hyderabad. Listing counts are computed from
// content/properties.ts. `aliases` feed search: add any locality or landmark
// people might type for an area (lower or mixed case is fine).
// `image`: a real, licensed photo of the area or its nearest landmark, with
// alt text saying exactly what it shows (credits in content/credits.ts).
// Where no honest area photo exists (Rajendra Nagar, Kollur), the tile uses a
// render of a project we represent there, captioned with the project and
// "Artist's impression".
export const areas: Area[] = [
  {
    slug: "rajendra-nagar",
    name: "Rajendra Nagar",
    city: "Hyderabad",
    aliases: ["Budvel", "Gaganpahad"],
    image: { src: "/projects/the-prestige-city/3.webp", alt: "Aerial render of The Prestige City beside the lake, Rajendra Nagar" },
    imageCaption: "The Prestige City, Rajendra Nagar · Artist’s impression",
  },
  {
    slug: "kokapet",
    name: "Kokapet",
    city: "Hyderabad",
    aliases: ["Neopolis"],
    image: { src: "/areas/kokapet.webp", alt: "Kokapet Financial District skyline, seen from Neopolis" },
  },
  {
    slug: "mamidipally",
    name: "Mamidipally – RGIA Road",
    city: "Hyderabad",
    aliases: ["Shamshabad", "RGIA", "Airport"],
    image: { src: "/areas/mamidipally.webp", alt: "Rajiv Gandhi International Airport at Shamshabad, near Mamidipally" },
  },
  {
    slug: "kollur",
    name: "Kollur",
    city: "Hyderabad",
    aliases: ["Tellapur", "Velimela"],
    image: { src: "/projects/prestige-golden-grove/1.webp", alt: "Render of Prestige Golden Grove's towers at dusk, Kollur" },
    imageCaption: "Prestige Golden Grove, Kollur · Artist’s impression",
  },
  {
    slug: "kukatpally",
    name: "Kukatpally",
    city: "Hyderabad",
    aliases: ["KPHB"],
    image: { src: "/areas/kukatpally.webp", alt: "Residential towers at Malaysian Township, Kukatpally" },
  },
  {
    slug: "gachibowli",
    name: "Gachibowli",
    city: "Hyderabad",
    aliases: ["Raidurg", "Rai Durg", "Raidurgam", "Financial District", "Gachibowli"],
    image: { src: "/areas/gachibowli.webp", alt: "Malkam Cheruvu lake near Raidurg at sunrise, with the city skyline behind" },
  },
];

export const areaBySlug = (slug: string) => areas.find((a) => a.slug === slug);
