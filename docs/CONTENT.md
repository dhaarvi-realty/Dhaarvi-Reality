# Editing site content

All content lives in typed files under `content/`. After any change run `npm run check` (typecheck, lint, tests, build, placeholder and link check).

Golden rule: **never invent** a price, size, date, RERA number, quote, stat or name. Leave a field out and the site hides it.

## Projects: `content/properties.ts`

One `project({ ... })` entry per project. Optional fields and what happens when they're missing:

| Field | Missing → |
|---|---|
| `priceMin` / `priceMax` (rupees) | "Price on request"; budget filter and price sort stay hidden until any project has a price |
| `areaSqft` `{ min, max }` | Size row hidden |
| `possession` | Possession row hidden |
| `rera` `[{ number, label? }]` | RERA row hidden |
| `images` | Branded project card (olive, project name) instead of photos |
| `amenities` | Amenities block hidden |
| `location` `{ lat, lng }` | "Search on Google Maps" link instead of an embedded map |
| `floorPlans`, `brochure` | "Request plans and brochure" button |

`featured: true` puts a project on the homepage (first four by `order`).

### Adding real photos (one line per project)

1. Put the files in `public/projects/<slug>/`, e.g. `public/projects/the-prestige-city/1.webp` (WebP, about 2400px wide, under 400 KB).
2. Add one line to that project's entry:

```ts
images: [img("the-prestige-city/1.webp", "Lake-facing towers at The Prestige City"), img("the-prestige-city/2.webp", "Clubhouse pool")],
```

The first image becomes the cover on cards, featured rows, the gallery and the share image. Only use real project photos from the developer (with permission) or our own shoot. **Never a stock photo under a project's name.**

## Areas: `content/areas.ts`

`aliases` are other names people search for (localities, landmarks). Listing counts are computed. Add `image` only with a real photo of that area; without one the tile is typographic.

## Developers: `content/developers.ts`

Text wordmarks. Add `logo: { src: "/brand/partners/<slug>.svg", alt: "<name>" }` only once the developer has given written permission.

## Business details: `content/settings.ts`

`email`, `address`, `agentRera` (TS RERA agent registration) and `socials` are optional. Each one appears in the header, footer, contact page and enquiry card as soon as it's set; the office map appears with the address.

## Homepage and About copy: `content/home.ts`

- `founder`: set name, role, portrait (`photo`) and story to show the founder spread. Until then the factual `story` is shown.
- `stats`: real numbers only. The block hides while empty.
- `whyDhaarvi.quote`: a real line from the founder.

## Testimonials: `content/testimonials.ts`

Real buyers only, with written consent:

```ts
{ quote: "…", name: "A. Reddy", purchase: "3 BHK, Kokapet", year: 2026, consent: true }
```

The section appears once there are at least 3.

## Photos that are not projects

`content/credits.ts` lists the four Unsplash atmosphere photos (hero, type cards, enquiry card). They show no Dhaarvi project and must never be used for one.
