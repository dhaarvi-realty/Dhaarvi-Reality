// Data model (SPEC section 5). Shared by content/*.ts now and Sanity in Phase 5.

export type ImageKind = "render" | "representational";

export type ImageRef = {
  src: string;
  alt: string;
  /** True for free-licence atmosphere photos in public/sample/ (see content/credits.ts). Never used for a project. */
  sample?: boolean;
  /**
   * What a developer image is (not a photo), shown as a label on the image:
   * "render" = "Artist's impression"; "representational" = an image the
   * developer marks as AI-generated / for representational purposes
   * ("Representational image"). Omit for photos.
   */
  imageKind?: ImageKind;
  /**
   * CSS object-position for this image wherever it is cropped (cards, featured
   * rows, gallery), e.g. "50% 20%" to keep a tower's top in frame. Default "center".
   */
  position?: string;
};

export type PropertyType = "Apartment" | "Villa" | "Plot" | "Commercial";
export type PropertyStatus = "Under construction" | "New launch" | "Available" | "Few units left" | "Sold out";

/** A RERA registration. `label` tells several apart, e.g. "Apartments" and "Villas". */
export type Rera = { number: string; label?: string };

/** An official developer logo in public/partners/ (see docs/CONTENT.md). */
export type DeveloperLogo = {
  /** e.g. "/partners/prestige-group.svg" (SVG, or PNG/WebP with a transparent background) */
  src: string;
  /** Intrinsic size of the file, in px (or the SVG viewBox). Sets the aspect ratio. */
  width: number;
  height: number;
  /**
   * The visible artwork inside the file, in the same units (transparent
   * padding excluded). Sizing uses this box; padding overflows invisibly.
   * Omit when the artwork fills the file.
   */
  ink?: { x: number; y: number; width: number; height: number };
};

export type Developer = {
  slug: string;
  name: string;
  /** Only with the developer's permission. Until then the name is set as a text wordmark. */
  logo?: DeveloperLogo;
  /**
   * "tinted" (default): shown in a muted taupe until hover/focus, then full colour.
   * "original": always full colour (for marks that must not be recoloured).
   */
  logoMode?: "tinted" | "original";
  /**
   * "dark": the official file is drawn for dark backgrounds (e.g. a white
   * logo), so its partner cell turns olive on hover to reveal it. Default "light".
   */
  logoOn?: "light" | "dark";
  story?: string;
};

export type Area = {
  slug: string;
  name: string;
  city: string;
  /** Other names people search for: localities and landmarks in or near this area. */
  aliases: string[];
  /** A real photo of the area, or a project render. Without one the tile is typographic. */
  image?: ImageRef;
  /** Shown on the tile when the image needs saying what it is, e.g. "The Prestige City, Rajendra Nagar · Artist's impression". */
  imageCaption?: string;
};

export type Property = {
  slug: string;
  name: string;
  /** Main type; drives the type badge. */
  type: PropertyType;
  /** Further types in the same project (e.g. a township with villas too). Matched by the type filter. */
  alsoTypes?: PropertyType[];
  /** Developer slug */
  developer: string;
  /** Area slug */
  area: string;
  /** Neighbourhood within the area, e.g. "Budvel" or "KPHB Phase 4". */
  locality: string;
  /** Rupees. Empty means "Price on request". */
  priceMin?: number;
  priceMax?: number;
  /** Display line, e.g. "3, 4 BHK". */
  configuration: string;
  /** BHK values offered, for the BHK filter, e.g. [3, 3.5, 4]. */
  bhk: number[];
  bathrooms?: number;
  areaSqft?: { min: number; max: number };
  /** Year or date. Empty = not shown. */
  possession?: string;
  status?: PropertyStatus;
  /** Empty = not shown. */
  rera: Rera[];
  featured: boolean;
  order: number;
  /**
   * Real project photos only (from the developer or our own shoot), first one
   * is the cover. Empty = the branded project card is shown instead.
   * Never put a stock photo here. See docs/CONTENT.md.
   */
  images?: ImageRef[];
  /**
   * Listing cards only, when the developer's only official images are too
   * small for a cover (cards render ~400px wide, so >= 800px is enough). The
   * property page and featured rows keep the branded card. Ignored when
   * `images` is set.
   */
  cardImage?: ImageRef;
  floorPlans: ImageRef[];
  brochure?: string;
  overview: string;
  amenities: string[];
  location?: { lat: number; lng: number };
  seo?: { title?: string; description?: string; image?: ImageRef };
};

/** A real buyer's quote. Shown only when `consent` is true (written permission received). */
export type Testimonial = {
  quote: string;
  name: string;
  /** What they bought, e.g. "3 BHK, Kokapet". */
  purchase: string;
  year: number;
  photo?: ImageRef;
  /** True only once the buyer has given written permission to publish. */
  consent: boolean;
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
  /** Free text: project, developer, area, locality, type or BHK (lib/search.ts). */
  q?: string;
  type?: string;
  area?: string;
  developer?: string;
  budget?: string;
  beds?: string;
  possession?: string;
  sort?: string;
};
