// Data model (SPEC section 5). Shared by content/*.ts now and Sanity in Phase 5.

export type ImageRef = {
  src: string;
  alt: string;
  /** True for free-licence stand-in photos in public/sample/ (see content/credits.ts). */
  sample?: boolean;
};

export type PropertyType = "Apartment" | "Villa" | "Plot" | "Commercial";
export type PropertyStatus = "Available" | "Few units left" | "Sold out" | "New launch";

export type Developer = {
  slug: string;
  name: string;
  logo?: ImageRef;
  story: string;
};

export type Area = {
  slug: string;
  name: string;
  city: string;
  image: ImageRef;
  pitch: string;
};

export type Property = {
  slug: string;
  name: string;
  type: PropertyType;
  /** Developer slug */
  developer: string;
  /** Area slug */
  area: string;
  /** Rupees. Empty means "Price on request". */
  priceMin?: number;
  priceMax?: number;
  configuration: string;
  bedrooms?: number;
  bathrooms?: number;
  areaSqft?: { min: number; max: number };
  possession: string;
  status?: PropertyStatus;
  reraNumber?: string;
  featured: boolean;
  order: number;
  coverImage: ImageRef;
  gallery: ImageRef[];
  floorPlans: ImageRef[];
  brochure?: string;
  overview: string;
  amenities: string[];
  location?: { lat: number; lng: number };
  seo?: { title?: string; description?: string; image?: ImageRef };
};

export type Testimonial = {
  name: string;
  place: string;
  quote: string;
  photo?: ImageRef;
};

export type TeamMember = {
  name: string;
  role: string;
  photo?: ImageRef;
  bio: string;
};

export type Stat = { value: string; label: string };

/** /properties filters, as they appear in the URL (SPEC 3). All values are strings. */
export type PropertyFilters = {
  type?: string;
  area?: string;
  developer?: string;
  budget?: string;
  beds?: string;
  possession?: string;
  sort?: string;
};
