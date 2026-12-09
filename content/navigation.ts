export type NavLink = { label: string; href: string };

/** Main navigation (SPEC section 3). */
export const mainNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Apartments", href: "/properties?type=apartment" },
  { label: "Villas", href: "/properties?type=villa" },
  { label: "Contact", href: "/contact" },
];

export const enquireLink: NavLink = { label: "Enquire", href: "/contact" };

export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Properties", href: "/properties" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Categories",
    links: [
      { label: "Apartments", href: "/properties?type=apartment" },
      { label: "Villas", href: "/properties?type=villa" },
    ],
  },
];

export const legalNav: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Image credits", href: "/credits" },
];

/** Routes that open on an olive hero, where the header starts transparent. */
export const heroRoutes = ["/", "/about", "/contact", "/properties"];
