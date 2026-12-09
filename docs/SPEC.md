# Dhaarvi Realty — website spec

Premium portfolio and listings site for Dhaarvi Realty, an authorised sales partner for leading developers.
Visual reference: the "Dhaarvi Realty — Final Logo" design canvas (boards: Final logo, Colour themes, Palette, Homepage preview).
Theme: **Linen & Olive** (final). Tokens: `styles/tokens.css`.

## 1. Stack
| Layer | Choice |
|---|---|
| Framework | Next.js (latest, App Router), React, TypeScript strict |
| Styling | Tailwind CSS, theme colours mapped from `styles/tokens.css` |
| Motion | Framer Motion (reveals, layout, page change), Lenis (smooth scroll, desktop only) |
| Fonts | `next/font/google`: Cormorant Garamond (400, 500, italics), Inter (300–600) |
| Content | Phase 1–3: typed data in `content/*.ts`. Phase 5: Sanity CMS |
| Forms | Server action → email via Resend (+ optional Google Sheet). Honeypot + Cloudflare Turnstile |
| WhatsApp | `https://wa.me/<number>?text=<prefilled message with property name>` |
| Hosting | Vercel on the client's account; GA4 events for enquiry, WhatsApp and call clicks |
| Repo + deploys | Client's personal GitHub (`dhaarvirealty/dhaarvi-realty`). Work happens on `dev`; production deploys when a pull request is merged into `main` |
| Domain | `https://dhaarvirealty.in` (bought). Single source: `SITE_URL` in `lib/site.ts`, used for `metadataBase` |

## 2. Design rules
- Surfaces: linen page, sand alternate sections, white cards, olive hero/footer/dark bands.
- Buttons: clay solid on light; champagne solid with olive text on olive; outline variants. Square corners (2px), spaced capitals, 12px, 0.18em.
- Headings: Cormorant Garamond 400–500. Display 52→104px (`clamp(3.25rem, 7vw, 6.5rem)`), H2 40→60px, H3 28→48px. Accent second line italic (clay on light, champagne on dark).
- Labels: Inter 500, 11px, capitals, 0.28em, bronze on light / champagne on dark.
- Body: Inter 400, 16–17px, line-height 1.6, espresso on linen.
- Layout: container 1240px; side padding 24/40/64px; sections 96px (mobile) → 144px (desktop) vertical.
- Shadow only for raised panels (search bar, menus): `--shadow-raised`.
- Accessibility: WCAG AA contrast (all token pairs above already pass), keyboard access to menus/filters/forms, visible focus ring (champagne on olive, clay on light).

## 3. Sitemap
| Page | Route | Notes |
|---|---|---|
| Home | `/` | 12 sections, below |
| About | `/about` | Founder story + portrait, values, partner developers, process, CTA |
| Browse | `/properties` | Filters in URL: `type, area, developer, budget, beds, possession, sort` |
| Property | `/properties/[slug]` | Gallery + lightbox, sticky info card, overview, amenities, map, floor plans, brochure, similar homes |
| Apartments / Villas | nav links to `/properties?type=apartment` / `?type=villa` | no separate pages |
| Contact | `/contact` | Enquiry form, WhatsApp, call, office map |
| Legal | `/privacy`, `/terms` | |
| 404 | | Search bar + home link |

Navigation: Home · About · Apartments · Villas · Contact + "Enquire" button. Floating WhatsApp button on every page.

## 4. Homepage sections (in order)
1. **Intro loader** (first visit per session, 0.6s): olive overlay, light-gold emblem fades in, line draws, fades out. The page renders underneath from the first frame, so it never delays LCP. Not shown with reduced motion or to crawlers.
2. **Hero** (olive): nav with logo-light.png; label tagline; headline "Find your place. / *Own your landmark.*"; one-line intro; buttons "Explore properties" + "Talk to us"; faint emblem watermark; thin champagne frame inset 28px; slow image zoom when a hero photo is supplied.
3. **Search bar** overlapping the hero edge: Developer, Area, Type, Budget, Search → `/properties?…`.
4. **Developer partners**: "Authorised sales partner for" + logo strip (staggered fade-in).
5. **Intro + founder teaser**: short story, founder portrait, 3–4 stats (real numbers only), link to About.
6. **Two ways to call it home**: Apartments / Villas photo cards → filtered browse.
7. **Featured residences**: 4 alternating rows (photo, developer badge, type, area, BHK, sq.ft, possession, price, View details).
8. **Areas we know**: bento grid of area cards with listing counts → filtered browse.
9. **Why Dhaarvi** (olive band): 5 reasons — curated selection, personal guidance, location insight, transparency, end-to-end support.
10. **Process**: 4 steps on a gold line that draws in — Understand, Discover, Evaluate, Own.
11. **Testimonials**: two marquees moving opposite ways, pause on hover.
12. **Enquiry**: split card (photo + contact details | form: name, phone +91, email, interested in, preferred area, message) then **footer** (olive): CTA "Let's find your *landmark.*", logo-light, link columns, contact, socials, tagline in champagne.

## 5. Data model (`lib/types.ts`)
Property: `slug, name, type (Apartment|Villa|Plot|Commercial), developer (ref), area (ref), priceMin, priceMax (₹), configuration, bedrooms, bathrooms, areaSqft (range), possession, status (Available|Few units left|Sold out|New launch), reraNumber, featured, order, coverImage, gallery[], floorPlans[], brochure, overview, amenities[], location {lat,lng}, seo {title, description, image}`.
Developer: `slug, name, logo, story`. Area: `slug, name, city, image, pitch`. Testimonial: `name, place, quote, photo?`. TeamMember: `name, role, photo, bio`. Settings: `phone, whatsapp, email, address, socials`.
Price display: `₹3.20 – 3.90 Cr`; "Price on request" when empty. Budget bands: <1 Cr, 1–2, 2–5, 5–10, 10+ Cr.

## 6. Motion
| Effect | Spec |
|---|---|
| Line reveal (headings) | each line in overflow-hidden wrapper, translateY 110% → 0, 1.1s, ease-luxe, 0.12s stagger |
| Above-the-fold headings (hero, page headers) | visible from first paint (LCP): lines settle translateY 0.35em → 0, transform only, no mask or fade, 1.1s, ease-luxe, 0.12s stagger |
| Fade-up (blocks) | opacity 0→1, y 28px→0, 0.9s, ease-luxe, 0.08s stagger, once at 20% in view |
| Header | transparent over hero → linen 90% + 24px blur + hairline after 40px scroll, 0.7s |
| Hero parallax | image scale 1.1 + y up to 14%; text fades and rises −18% |
| Photo unmask | clip-path inset(12% 0 0 0) → 0 with scale 1.08→1, 1.4s |
| Card hover | image scale 1.05 over 1.4s; arrow nudges 2px |
| Filter change | Framer `layout` re-flow 0.5s, leaving cards fade/scale 0.96 |
| Reduced motion | no loader, parallax, marquee or zoom; 0.2s fades only |

## 7. SEO and quality
- Metadata per page, sitemap.xml, robots.txt, JSON-LD (RealEstateAgent, Residence/Offer), OG images.
- Targets: LCP < 2.5s on 4G, CLS < 0.1, Lighthouse ≥ 90 on all four.
- Show RERA numbers on property pages.

## 8. Content still needed from the client
Founder name/photo/story · real listings with photos, prices, RERA numbers · developer logos (with permission) · areas covered · testimonials (with permission) · phone, WhatsApp, email, address · social links · enquiry inbox (domain dhaarvirealty.in is bought).
