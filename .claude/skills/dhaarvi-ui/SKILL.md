---
name: dhaarvi-ui
description: Dhaarvi Realty design system. Use for ANY UI work on this site - pages, sections, components, buttons, cards, forms, header, footer, property listings, colours, typography, spacing or responsive layout. Overrides generic frontend-design choices.
---

# Dhaarvi Realty UI

The brand is fixed (Linen & Olive). Build in this style; do not invent a new aesthetic.
Spec: `docs/SPEC.md`. Tokens: `styles/tokens.css` (mapped to Tailwind). Component recipes: [components.md](components.md).

## Colour roles (Tailwind names)
| Role | Class | Never |
|---|---|---|
| Page / alt section / card | `bg-linen` / `bg-sand` / `bg-white` | other neutrals |
| Hero, footer, dark bands | `bg-olive` (hover `bg-olive-deep`) | black, navy, blue |
| Headings on light | `text-olive` | |
| Body / secondary text | `text-espresso` / `text-taupe` | grey from Tailwind |
| Buttons + links on light | `bg-clay hover:bg-clay-hover text-linen` | gold-rich for small text |
| Buttons on olive | `bg-champagne text-olive` + outline `ring-1 ring-champagne text-champagne` | clay on olive |
| Accent line in headings | italic `text-clay` (light) / `text-champagne` (dark) | |
| Tags, soft fills | `bg-sage-tint text-olive` | sage as text colour |
| Tagline | `text-tagline-light` / `text-tagline-dark`, `tracking-tagline uppercase` | bold, gradient |

## Type
- Display / H1: `font-display font-normal leading-[0.98] text-[clamp(3.25rem,7vw,6.5rem)]`.
- H2: `font-display text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.05]`; H3 `text-[clamp(1.75rem,3vw,3rem)]`.
- Big headings are two lines; line two italic in the accent colour.
- Label/eyebrow: `font-body text-[11px] font-medium uppercase tracking-tagline` with a 32px rule before it.
- Body: `font-body text-base md:text-[17px] leading-relaxed text-espresso`.

## Layout
- Wrap content in `container-site` (1240px, side padding 24/40/64).
- Section padding `py-24 md:py-36`. Alternate linen and sand; olive for hero, "Why Dhaarvi" and footer.
- Corners square (`rounded-sm` = 2px). Shadow only on raised panels: `shadow-raised`.
- Mobile first. Check every component at 390px and 1440px.

## Logo
- `public/brand/logo-gold.png` on light, `logo-light.png` on olive. Never recolour, crop, redraw or add effects.
- Header uses the full logo at 56–64px high; mobile 44px. Favicon/app icons already in `public/brand/`.

## Content rules
- Never invent prices, listings, developers, testimonials, numbers or names. Use `[PLACEHOLDER]` strings from `content/*.ts`.
- Prices formatted `₹3.20 – 3.90 Cr`; empty price shows "Price on request".
- Tagline text is exactly `BUILDING TRUST • CREATING LANDMARKS`.

## Accessibility (must pass)
- Real `<button>`, `<a>`, `<label>`; visible focus ring (`focus-visible:ring-2 ring-clay` on light, `ring-champagne` on olive).
- All token pairs above meet WCAG AA; do not introduce new pairs without checking 4.5:1.
- Images via `next/image` with meaningful `alt`; decorative images `alt=""`.

## Before saying done
Typecheck, lint, build; compare against the matching board on the "Dhaarvi Realty — Final Logo" canvas screenshot the user pasted.
