# Component recipes

## Buttons
```tsx
// variants: primary (light bg), onDark (olive bg), outline, outlineOnDark, text
const base = "inline-flex items-center gap-3 rounded-sm px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-500 ease-std focus-visible:outline-none focus-visible:ring-2";
const variants = {
  primary: "bg-clay text-linen hover:bg-clay-hover focus-visible:ring-clay",
  onDark: "bg-champagne text-olive hover:bg-linen focus-visible:ring-champagne",
  outline: "ring-1 ring-olive text-olive hover:bg-olive hover:text-linen focus-visible:ring-clay",
  outlineOnDark: "ring-1 ring-champagne text-champagne hover:bg-champagne hover:text-olive",
  text: "px-0 py-1 text-clay border-b border-clay hover:text-clay-hover",
};
```
Arrow icon (inline SVG, 14px) nudges `group-hover:translate-x-0.5 group-hover:-translate-y-0.5`.

## Eyebrow label
`<p class="flex items-center gap-3 text-[11px] font-medium uppercase tracking-tagline text-tagline-light"><span class="h-px w-8 bg-current"></span>Featured residences</p>`

## Two-line heading
```tsx
<h2 className="font-display text-olive ...">A private collection<br/><em className="italic text-clay">of landmarks.</em></h2>
```
Wrap with `LineReveal` from the dhaarvi-motion skill.

## Search bar (overlaps hero bottom by 64px)
White panel, `shadow-raised`, grid of labelled selects (Developer, Area, Type, Budget) + clay Search button full height. Labels 10px uppercase `text-clay`. Submits to `/properties?...`. Custom dropdown panel: white, `shadow-raised`, selected option `bg-olive text-linen` with a check.

## Property card
- `next/image` 4:3, price overlay bottom-left on a solid `bg-olive/70` strip (no gradients), type badge top-left (`bg-linen text-olive`), developer badge top-right (`bg-sage-tint text-olive`).
- Body: name `font-display text-2xl text-olive`; area with a small sage dot; spec row (beds · baths · sq.ft) separated by hairlines `border-espresso/10`; footer row: possession (label style) + "View details" text button.
- Whole card is one link; hover zooms image only.

## Featured row (homepage, alternating)
Image 7 cols / text 5 cols, swapping sides each row; big index number `font-display text-5xl text-sand` behind the title.

## Area card (bento)
Photo with `bg-olive/55` scrim, area name `font-display text-3xl text-linen`, count `text-champagne`, one-line pitch.

## Forms
Inputs: bottom border only `border-b border-espresso/20 focus:border-clay`, label above in label style, 16px text (prevents iOS zoom). Errors `text-clay` with an icon, never red. Success state replaces the form with a thank-you and WhatsApp link.

## Header
Fixed; over the hero transparent with `logo-light`; after 40px scroll `bg-linen/90 backdrop-blur-xl shadow-[0_1px_0_rgba(62,74,66,0.08)]` with `logo-gold`. Nav links 12px uppercase tracking 0.18em. Mobile: full-screen `bg-olive` menu, links in `font-display text-4xl text-linen`.

## Footer
`bg-olive`, CTA line "Let's find your *landmark.*", champagne button, logo-light, columns (Explore, Categories, Get in touch) with headings in label style `text-champagne`, socials as 40px ring icons, bottom bar with tagline in `text-tagline-dark`.

## Floating WhatsApp
56px circle `bg-olive text-champagne ring-1 ring-champagne/40` bottom-right (24px inset), label slides out on hover, `aria-label="Chat on WhatsApp"`.
