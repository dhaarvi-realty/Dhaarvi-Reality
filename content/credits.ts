// SAMPLE PHOTOS. Every image in public/sample/ is a free-licence stand-in from
// Unsplash (https://unsplash.com/license), used only until the client supplies
// real photography. None of them shows a Dhaarvi listing. Replace all of them
// before launch, then delete this file and public/sample/.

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
  { file: "/sample/founder-portrait.webp", unsplashId: "ehUYU820lcA", photographer: "Danny Ocean", profile: "https://unsplash.com/@d_ocean", page: u("ehUYU820lcA"), usedFor: "Founder portrait placeholder" },
  { file: "/sample/type-apartments.webp", unsplashId: "4KRJEfaqY-A", photographer: "Eduardo Alvarado", profile: "https://unsplash.com/@itsthelalo", page: u("4KRJEfaqY-A"), usedFor: "Apartments card" },
  { file: "/sample/type-villas.webp", unsplashId: "ylyn5r4vxcA", photographer: "Alejandra Cifre González", profile: "https://unsplash.com/@alexciland", page: u("ylyn5r4vxcA"), usedFor: "Villas card" },
  { file: "/sample/featured-1.webp", unsplashId: "4453DIQWtsQ", photographer: "Tobias Wilden", profile: "https://unsplash.com/@tobiasw", page: u("4453DIQWtsQ"), usedFor: "Featured row 1" },
  { file: "/sample/featured-2.webp", unsplashId: "3ddHcjHmiGw", photographer: "Naksha Banwao", profile: "https://unsplash.com/@nakshabanwao", page: u("3ddHcjHmiGw"), usedFor: "Featured row 2" },
  { file: "/sample/featured-3.webp", unsplashId: "iYQT6PNToYo", photographer: "Ricardo Gomez Angel", profile: "https://unsplash.com/@rgaleriacom", page: u("iYQT6PNToYo"), usedFor: "Featured row 3" },
  { file: "/sample/featured-4.webp", unsplashId: "43vHzsfrmxk", photographer: "Melrose By The Lake", profile: "https://unsplash.com/@melrosebythelake", page: u("43vHzsfrmxk"), usedFor: "Featured row 4" },
  { file: "/sample/area-1.webp", unsplashId: "OZqSEnHFtqk", photographer: "Rafael Padeiro", profile: "https://unsplash.com/@padi26", page: u("OZqSEnHFtqk"), usedFor: "Area tile 1" },
  { file: "/sample/area-2.webp", unsplashId: "36OhIekyLOs", photographer: "Nikita Khavkin", profile: "https://unsplash.com/@nikkhav", page: u("36OhIekyLOs"), usedFor: "Area tile 2" },
  { file: "/sample/area-3.webp", unsplashId: "cvVRyT9Gzpo", photographer: "set.sj", profile: "https://unsplash.com/@setsj", page: u("cvVRyT9Gzpo"), usedFor: "Area tile 3" },
  { file: "/sample/area-4.webp", unsplashId: "2Zav6Fz4iUM", photographer: "Yen Vu", profile: "https://unsplash.com/@yenvu2410", page: u("2Zav6Fz4iUM"), usedFor: "Area tile 4" },
  { file: "/sample/area-5.webp", unsplashId: "TPcyaJWd1_Y", photographer: "Kacper Zacharski", profile: "https://unsplash.com/@puffercat", page: u("TPcyaJWd1_Y"), usedFor: "Area tile 5" },
  { file: "/sample/area-6.webp", unsplashId: "SkkFuczPylM", photographer: "Hansheng Zhao", profile: "https://unsplash.com/@co", page: u("SkkFuczPylM"), usedFor: "Area tile 6" },
  { file: "/sample/enquiry-interior.webp", unsplashId: "CCQi3pV95k0", photographer: "Clay Banks", profile: "https://unsplash.com/@claybanks", page: u("CCQi3pV95k0"), usedFor: "Enquiry card" },
];

/** Shorthand for a sample image reference. */
export function sample(file: string, alt: string) {
  return { src: `/sample/${file}`, alt, sample: true as const };
}
