# Build prompts for Claude Code

Run one phase per session. Start each with `/clear`, paste the prompt, review the plan before saying "go", and commit when the phase passes. Paste screenshots of the matching canvas board when a phase builds something visual.

## Phase 0 — Scaffold
This is a fresh create-next-app project (App Router, TypeScript, Tailwind, ESLint) with our kit copied in: CLAUDE.md, docs/, styles/ and public/brand/. Keep those as they are. Map every variable in styles/tokens.css into the Tailwind theme (colours, fonts, ease curves, container), load Cormorant Garamond and Inter with next/font, and set the favicon and apple icon from public/brand/. Install framer-motion and lenis. Finish with a bare home page that shows the tokens as swatches so I can check them. Run typecheck, lint and build and show me the output.

## Phase 1 — Layout shell
Read docs/SPEC.md sections 2, 3 and 6. Build the site shell: header (transparent over the hero, then linen with blur after 40px scroll), full-screen mobile menu on olive, footer exactly as SPEC section 4 item 12, floating WhatsApp button, Lenis smooth scroll on desktop, and reusable motion primitives (LineReveal, FadeUp, Unmask) that respect prefers-reduced-motion. Plan first, then build. Check at 390px and 1440px.

## Phase 2 — Homepage
Build homepage sections 1–12 from docs/SPEC.md section 4 using placeholder content from content/*.ts (no invented facts: use [PLACEHOLDER] strings). Match the "Homepage preview" board for colours and spacing. Be ambitious: loader, hover states, empty states, keyboard access. Plan first.

## Phase 3 — Properties
Add lib/types.ts from SPEC section 5 and 6 sample properties in content/properties.ts marked as sample. Build /properties with URL-synced filters and Framer layout animation, and /properties/[slug] with gallery + lightbox, sticky info card, amenities, map embed, similar homes. Add generateStaticParams and metadata.

## Phase 4 — Enquiries
Build the enquiry form as a server action with zod validation, honeypot and Turnstile, sending email through Resend (keys in .env.local, add .env.example). Add WhatsApp and call links with the property name pre-filled, and GA4 events for enquiry, WhatsApp and call clicks.

## Phase 5 — CMS
Set up Sanity with schemas matching lib/types.ts, an embedded studio at /studio, and swap content/*.ts reads for GROQ queries with ISR. Keep the sample data as a seed script.

## Phase 6 — Launch checks
Add sitemap, robots, JSON-LD and OG images; run Lighthouse on home, browse and one property page and fix anything under 90; check contrast and keyboard navigation; then prepare the Vercel deploy steps for me.
