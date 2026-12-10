---
name: dhaarvi-motion
description: Dhaarvi Realty animation system. Use whenever adding or changing animation, scroll effects, reveals, parallax, hover effects, page transitions, the intro loader, marquees, smooth scrolling or filter transitions on this site.
---

# Dhaarvi Realty motion

Motion should feel slow, smooth and expensive: long ease-out, short travel, no bounce, no spring overshoot.
Code for every pattern below: [recipes.md](recipes.md). Reuse the primitives in `components/motion/`; create them from the recipes if missing.

## Constants
- `EASE_LUXE = [0.19, 1, 0.22, 1]` for reveals, hovers, header. `EASE_STD = [0.4, 0, 0.2, 1]` for colour changes.
- Durations: colour 0.5s · fade-up 0.9s · line reveal 1.1s · photo unmask 1.4s · hover zoom 1.4s · page change 0.3s (none with reduced motion).
- Stagger: 0.08s siblings, 0.12s heading lines.
- Travel: 28px desktop, 16px mobile.

## Catalogue (where each is used)
| Pattern | Primitive | Used on |
|---|---|---|
| Heading line reveal | `<LineReveal>` | every H1/H2 |
| Fade-up | `<FadeUp>` / `<Stagger>` | labels, paragraphs, cards, buttons |
| Photo unmask | `<Unmask>` | section photos, featured rows |
| Hero parallax | `useHeroParallax()` | home hero only |
| Header state | `useScrolled(40)` | header |
| Hover zoom | CSS `group-hover:scale-105 duration-[1400ms] ease-luxe` | cards, area tiles |
| Filter re-layout | `motion` `layout` + `AnimatePresence mode="popLayout"` | /properties grid |
| Process line draw | `scaleX` 0→1 from left, 1.6s | process section |
| Marquee | CSS keyframes, pause on hover | testimonials, partner logos |
| Intro loader | `<IntroLoader>` once per session, ≤1.2s | root layout |
| Smooth scroll | `<SmoothScroll>` (Lenis) | root layout, desktop only |
| Page change | `app/template.tsx` fade 0.3s, off with reduced motion | all routes |

## Rules
- Every primitive checks `useReducedMotion()`; reduced motion = 0.2s opacity only, no loader, parallax, marquee or zoom.
- Animate only `transform`, `opacity` and `clip-path`. Never animate width/height/top/left.
- Reveals run once (`viewport={{ once: true, amount: 0.2 }}`).
- Text is in the HTML from the start (SEO); only its visibility animates.
- Motion lives in small client components; pages stay Server Components.
- Lenis off on touch devices (`pointer: coarse`) and with reduced motion.
- No scroll-jacking, no autoplay video with sound, nothing that delays reading more than 1.2s.
