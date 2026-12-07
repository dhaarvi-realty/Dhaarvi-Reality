# Phase 3 plan: properties, about, contact, legal, 404

Status: approved, not built yet. Scope = docs/PROMPTS.md Phase 3 plus the additions agreed on 2026-12-07.
Load the `dhaarvi-ui` and `dhaarvi-motion` skills before building. Commit only when told; suggested message: "Phase 3: properties, about, contact, legal, 404".

## Next 16 notes (Cache Components is on in next.config.ts)
- **`dynamicParams` is not available** with Cache Components (docs: route-segment-config/dynamicParams.md). Unknown `/properties/[slug]` values must call `notFound()` in the page.
- **`generateStaticParams` must return at least one param**; an empty array is a build error (docs: functions/generate-static-params.md, "With Cache Components").
- **`searchParams` / `useSearchParams` are runtime data**: whatever reads them must sit inside `<Suspense>`, or the build fails (docs: getting-started/08-caching.md). Give the boundary a useful fallback so the static shell still has content.
- `not-found.tsx` renders inside the root layout (header, footer, fonts come for free); `global-not-found` is not needed.
- `partialPrefetching` is on: links to `?type=…` URLs prefetch the App Shell only; that's fine for client-side filtering.

## Content rules
- Use only the **4 existing placeholder properties**. No new listings.
- Never invent prices, RERA numbers, sizes, dates, coordinates or developer names. New fields are `[PLACEHOLDER]` or left empty.
- Gallery images reuse only photos already in `public/sample/`, marked `sample: true`, alt text ending "(sample photo)".

## 1. Data (`lib/types.ts`, `content/properties.ts`)
- Types already match SPEC 5. Add a `PropertyFilters` type for the URL filters.
- The 4 placeholders keep slug, type, area and developer slug. Add `[PLACEHOLDER]` / empty values for overview, amenities, RERA, beds, baths, sq.ft, price, location, floor plans, brochure. Galleries from existing sample photos.
- Helpers: `propertyBySlug`, `filterProperties(params)`, `similarProperties(p)` (same type or same area, up to 3, excluding itself), and `availableFilters(properties)` (see 2).

## 2. `/properties` (browse)
- Server Component page with an olive `PageHeader` ("Browse residences / *accent line*").
- Client `PropertyBrowser` syncs filters to the URL with `useSearchParams` + `router.replace`: `type, area, developer, budget, beds, possession, sort`. Wrapped in `<Suspense>` with the unfiltered grid as fallback, so the static HTML lists every card.
- **Data-driven filters:** a filter renders only when at least one property has data for it. Budget appears once any property has `priceMin`/`priceMax`; beds once any has `bedrooms`; possession once any has a real (non-placeholder) value. They appear automatically when real data lands. No filter that can only return "no results".
- Controls reuse `components/ui/Select`; "Clear filters" button; live result count (`aria-live="polite"`).
- Grid: Framer `layout` + `AnimatePresence mode="popLayout"` (0.5s, ease-luxe, leaving cards fade/scale 0.96); reduced motion = 0.2s fade.
- `PropertyCard` per components.md: 4:3 image, `bg-olive/70` price strip, type badge (`bg-linen`), developer badge (`bg-sage-tint`), name, area with sage dot, spec row, possession + "View details"; whole card one link; hover zooms image only.
- Empty state (only reachable via combinations): "No residences match", Clear + Enquire buttons.
- Header links `?type=apartment` / `?type=villa` use the same filters.

## 3. `/properties/[slug]` (detail)
- `generateStaticParams` returns the 4 slugs; unknown slug → `notFound()`. `generateMetadata` per property.
- Breadcrumb: Home / Properties / name.
- **Gallery + lightbox** (client): open on click/Enter, Esc closes, arrow keys move, focus trapped and restored. Reduced motion = fades only. Falls back to the cover image.
- **Sticky info card** (desktop sticky, normal flow on mobile): price ("Price on request"), status, **RERA [PLACEHOLDER]**, configuration, possession, Enquire (→ `/contact?property=<slug>`), WhatsApp with property name pre-filled (`whatsappHref(message)`), call.
- **Mobile sticky bottom bar** (below `lg`): Enquire + WhatsApp, safe-area padding. The floating `WhatsAppButton` is **hidden on property detail pages** so they don't overlap (pathname check for `/properties/<slug>`), and the page gets bottom padding so the footer isn't covered.
- Sections: overview; amenities (empty state); location (placeholder panel "Map coming soon" — embed renders automatically once `location` exists); floor plans + brochure (empty states); similar homes (reuse `PropertyCard`).

## 4. `/about`
- Olive `PageHeader`, then existing `IntroFounder`, `Partners`, `WhyDhaarvi`, `Process`, then a CTA band → `/contact`. Copy stays `[PLACEHOLDER]`.
- `SectionHeading`'s `number` prop becomes optional so homepage numbering (01–08) doesn't appear out of order elsewhere.

## 5. `/contact`
- Olive `PageHeader`, existing `Enquiry` section (form + contact details), office map placeholder panel (no address yet).
- **`?property=<slug>`**: shows an "Enquiring about: <property name>" chip above the form (with a remove ×), keeps the slug in a hidden `property` input for Phase 4, and pre-selects the matching type and area. Unknown slug → no chip. Reads `useSearchParams` inside `<Suspense>` (fallback = form without chip). Still no sending: that's Phase 4.

## 6. `/privacy` and `/terms`
- Simple linen pages on a shared `LegalPage` layout: two-line heading, "Last updated [PLACEHOLDER]", `[PLACEHOLDER]` sections. Footer already links them via `legalNav`.

## 7. `app/not-found.tsx`
- Linen page, two-line heading ("Page not / *found.*"), one line of copy, faint emblem watermark, `LineReveal` + `FadeUp`.
- **Search bar** (reuse `SearchBar`, without the hero overlap offset) → `/properties?…`.
- Buttons: Home (clay solid) and Browse properties (outline).

## 8. Shared
- New `components/layout/PageHeader.tsx` (olive band, eyebrow, two-line `LineReveal`) and `components/layout/LegalPage.tsx`.
- `heroRoutes` += `/about`, `/contact`, `/properties` (header starts transparent over their olive band). Detail, legal and 404 pages start with the linen header.
- Root metadata gets a title template `%s · Dhaarvi Realty`; every new page sets title + description.
- `/tokens`: `if (process.env.NODE_ENV === "production") notFound();` — still works in `npm run dev`.

## 9. Checks
- `npx tsc --noEmit`, `npm run lint`, `npm run build`; show the output.
- **Link check:** `next start` in the background; a Node script (scratchpad, not committed) fetches every route, collects every internal `href` and the search form action, requests each, and reports any 404. Covers header, mobile menu, footer, hero buttons, search, cards, area tiles, 404 page links. Also confirms `/tokens` → 404 and `/properties/does-not-exist` → 404 in production.
- **Browser:** the in-app browser was not available when this plan was written. If it still isn't, the user runs `npm run dev` and checks console errors and layout at 390px and 1440px.

## Files
- New: `app/properties/page.tsx`, `app/properties/[slug]/page.tsx`, `app/about/page.tsx`, `app/contact/page.tsx`, `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/not-found.tsx`, `components/properties/{PropertyCard,PropertyBrowser,Filters,Gallery,Lightbox,InfoCard,MobileEnquiryBar}.tsx`, `components/layout/{PageHeader,LegalPage}.tsx`.
- Edited: `lib/types.ts`, `content/properties.ts`, `content/navigation.ts`, `components/home/SectionHeading.tsx`, `components/home/SearchBar.tsx` (optional overlap offset), `components/home/EnquiryForm.tsx` (chip + hidden field + pre-fill), `components/layout/WhatsAppButton.tsx` (hide on detail pages), `app/layout.tsx`, `app/tokens/page.tsx`.
