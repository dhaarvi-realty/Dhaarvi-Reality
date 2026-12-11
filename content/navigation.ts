import { CATEGORY_PAGES, categoryNavLinks } from "@/lib/category";

export type NavLink = { label: string; href: string };

/** Main navigation: Home, About, Apartments, Villas, Plots, Commercial, Contact. */
export const mainNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  ...categoryNavLinks(),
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
      ...categoryNavLinks(),
    ],
  },
];

export const legalNav: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Image credits", href: "/credits" },
];

/** Routes that open on an olive hero, where the header starts transparent. */
export const heroRoutes = ["/", "/contact", "/properties", ...Object.values(CATEGORY_PAGES).map((c) => c.path)];
