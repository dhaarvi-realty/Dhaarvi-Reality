import type { Graph, Person, RealEstateAgent, WithContext } from "schema-dts";
import type { Property } from "./types";
import { settings } from "@/content/settings";
import { founder } from "@/content/home";
import { areas, areaBySlug } from "@/content/areas";
import { developerBySlug } from "@/content/developers";
import { SITE_URL } from "./site";

const ORG_ID = `${SITE_URL}/#organization`;
const telephone = settings.phone.replace(/\s/g, "");

/**
 * Home only: the business. Name, logo, url, telephone, the five areas we
 * cover and the founder (name, title, About link). No address, ratings or reviews; sameAs only once socials are set in
 * content/settings.ts. Typed with schema-dts so only real schema.org
 * properties compile; lib/seo.test.ts parses it as JSON-LD.
 */
export function realEstateAgent(): WithContext<RealEstateAgent> {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": ORG_ID,
    name: "Dhaarvi Realty",
    url: SITE_URL,
    logo: `${SITE_URL}/brand/icon-512.png`,
    image: `${SITE_URL}/opengraph-image`,
    slogan: "Building trust • Creating landmarks",
    telephone,
    ...(settings.email ? { email: settings.email } : {}),
    areaServed: areas.map((a) => ({ "@type": "Place", name: `${a.name}, ${a.city}` })),
    ...(settings.socials.length ? { sameAs: settings.socials.map((s) => s.url) } : {}),
    ...(founder ? { founder: { "@type": "Person", name: founder.name, jobTitle: founder.role, url: ABOUT_URL } } : {}),
  };
}

const ABOUT_URL = `${SITE_URL}/about`;

/**
 * /about: the founder. Name, title, the About page, his portrait and the
 * business he works for; nothing else (no claims). Null without a founder.
 */
export function founderPerson(): WithContext<Person> | null {
  if (!founder) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${ABOUT_URL}#founder`,
    name: founder.name,
    jobTitle: founder.role,
    url: ABOUT_URL,
    ...(founder.photo ? { image: `${SITE_URL}${founder.photo.src}` } : {}),
    worksFor: { "@type": "RealEstateAgent", "@id": ORG_ID, name: "Dhaarvi Realty", url: SITE_URL },
  };
}

/** Property page: the project as a residence, with RERA numbers. No price or offer. */
export function residence(p: Property): Graph {
  const area = areaBySlug(p.area);
  const developer = developerBySlug(p.developer);
  const url = `${SITE_URL}/properties/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": p.type === "Apartment" ? "ApartmentComplex" : "Residence",
        "@id": `${url}#residence`,
        name: p.name,
        description: p.overview,
        url,
        ...(p.images?.length ? { image: p.images.map((i) => `${SITE_URL}${i.src}`) } : {}),
        address: {
          "@type": "PostalAddress",
          streetAddress: p.locality,
          addressLocality: area ? `${area.name}, ${area.city}` : settings.city,
          addressRegion: "Telangana",
          addressCountry: "IN",
        },
        ...(p.location ? { geo: { "@type": "GeoCoordinates", latitude: p.location.lat, longitude: p.location.lng } } : {}),
        additionalProperty: [
          { "@type": "PropertyValue" as const, name: "Configuration", value: p.configuration },
          ...(developer ? [{ "@type": "PropertyValue" as const, name: "Developer", value: developer.name }] : []),
          ...(p.possession ? [{ "@type": "PropertyValue" as const, name: "Possession", value: p.possession }] : []),
          ...(p.status ? [{ "@type": "PropertyValue" as const, name: "Status", value: p.status }] : []),
          ...p.rera.map((r) => ({ "@type": "PropertyValue" as const, name: r.label ? `TS RERA (${r.label})` : "TS RERA", value: r.number })),
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Properties", item: `${SITE_URL}/properties` },
          { "@type": "ListItem", position: 3, name: p.name, item: url },
        ],
      },
    ],
  };
}

/** Inner pages: the breadcrumb trail, Home first. `href` is a site path. */
export function breadcrumbList(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.href === "/" ? "" : c.href}`,
    })),
  };
}
