// ATMOSPHERE PHOTOS. Every image in public/sample/ is a free-licence photo from
// Unsplash (https://unsplash.com/license), used only for general mood (hero,
// type cards, enquiry card). None of them shows a Dhaarvi project, and they
// must never be used for one: projects show real photos or the branded
// project card. Replace with the client's own photography when available.

export type Credit = {
  file: string;
  unsplashId: string;
  photographer: string;
  profile: string;
  page: string;
  usedFor: string;
};

const u = (id: string) => `https://unsplash.com/photos/${id}`;

export const sampleCredits: Credit[] = [
  { file: "/sample/hero-tower.webp", unsplashId: "3fvIzn3I9jY", photographer: "Simone Hutsch", profile: "https://unsplash.com/@heysupersimi", page: u("3fvIzn3I9jY"), usedFor: "Hero" },
  { file: "/sample/type-apartments.webp", unsplashId: "4KRJEfaqY-A", photographer: "Eduardo Alvarado", profile: "https://unsplash.com/@itsthelalo", page: u("4KRJEfaqY-A"), usedFor: "Apartments card" },
  { file: "/sample/type-villas.webp", unsplashId: "ylyn5r4vxcA", photographer: "Alejandra Cifre González", profile: "https://unsplash.com/@alexciland", page: u("ylyn5r4vxcA"), usedFor: "Villas card" },
  { file: "/sample/enquiry-interior.webp", unsplashId: "CCQi3pV95k0", photographer: "Clay Banks", profile: "https://unsplash.com/@claybanks", page: u("CCQi3pV95k0"), usedFor: "Enquiry card" },
];

/** Shorthand for an atmosphere image reference. Alt text describes the photo itself. */
export function atmosphere(file: string, alt: string) {
  return { src: `/sample/${file}`, alt, sample: true as const };
}
