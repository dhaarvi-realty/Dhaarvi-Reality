# Dhaarvi Realty website

Marketing and listings site for Dhaarvi Realty, an authorised sales (channel) partner for large developers.
Full spec: @docs/SPEC.md · Build prompts: docs/PROMPTS.md

# Skills: load first
- Any UI work (pages, sections, components, layout, colours, type, forms): load the `dhaarvi-ui` skill before planning.
- Any animation (reveals, scroll effects, hovers, loader, page transitions, marquees, smooth scroll): load the `dhaarvi-motion` skill before planning.
- Sections with both: load both. Our skills override the generic frontend-design plugin wherever they differ.

# Workflow
- One phase per session, from docs/PROMPTS.md. Show a plan and wait for my "go" before editing files.
- Commit only when I say so, after the checks below pass.
- Work and push only on the dev branch. Never push to main; main only changes through a pull request that the client account merges with 'Create a merge commit' (that's what triggers the Vercel deploy).

# Commands
- Install: npm install
- Dev: npm run dev (http://localhost:3000)
- Typecheck: npx tsc --noEmit
- Lint: npm run lint
- Build (must pass before a task is done): npm run build

# Stack facts
- Next.js 16 + Tailwind CSS v4. The theme lives in app/globals.css (`@theme inline reference`). There is no tailwind.config; don't add one.
- Tailwind's default palette is removed: only token colours exist (bg-linen, bg-sand, bg-olive, text-clay, text-champagne ...). Widths: max-w-site, container-site.
- Root layout uses a plain `{ children: React.ReactNode }` type, not the generated LayoutProps.
- .claude/ and docs/ are excluded from Tailwind class scanning.
- Next 16 has breaking changes: check node_modules/next/dist/docs before using an unfamiliar API (see AGENTS.md).

# Brand decisions (not visible in code)
- Theme is final: Linen & Olive. Colours only from styles/tokens.css via Tailwind theme names; never hard-code new hex values.
- Logo files in public/brand/ are final: never redraw, recolour or crop. logo-gold.png on light, logo-light.png on olive.
- Tagline: "BUILDING TRUST • CREATING LANDMARKS", spaced capitals (tracking-tagline), text-tagline-light on light, text-tagline-dark on olive. Never bold, never gradient.
- Headings: Cormorant Garamond (font-display); line two of big headings italic in clay (light) or champagne (olive). Body: Inter (font-body).
- Never use sage or gold-rich for small text (fails contrast).
- Never invent listings, prices, developers, testimonials or stats. Use [PLACEHOLDER] until real content is supplied.

# Conventions
- App Router, TypeScript strict, Server Components by default; "use client" only for motion, filters and forms.
- Motion via Framer Motion + Lenis; every animation respects prefers-reduced-motion.
- Images through next/image; property data typed in lib/types.ts.

# Done means
- Typecheck, lint and build pass; layout checked at 390px and 1440px; show me the command output.

@AGENTS.md
