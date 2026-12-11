import { CATEGORY_PAGES, categoryNavLinks } from "@/lib/category";
import type { Property } from "@/lib/types";

export type NavLink = { label: string; href: string };

/**
 * Main navigation (SPEC section 3). "Plots" and "Commercial" appear only
 * when that category has listings (lib/category.ts).
 */
export const mainNavFor = (list?: Property[]): NavLink[] => [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Apartments", href: "/properties?type=apartment" },
  { label: "Villas", href: "/properties?type=villa" },
  ...categoryNavLinks(list),
  { label: "Contact", href: "/contact" },
];
export const mainNav: NavLink[] = mainNavFor();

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
