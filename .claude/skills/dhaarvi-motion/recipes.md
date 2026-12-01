# Motion recipes (Framer Motion + Lenis)

```ts
// components/motion/ease.ts
export const EASE_LUXE = [0.19, 1, 0.22, 1] as const;
export const EASE_STD = [0.4, 0, 0.2, 1] as const;
```

## LineReveal
Put `whileInView` on the overflow-hidden **wrapper**, never on the moving line: a line pushed 110% down inside its mask is fully clipped, so an observer on the line never fires and the heading stays invisible. The wrapper's `"shown"` state reaches the line through variants.
Start values live in motion values (not `initial`) so the server HTML and first client render match; reduced motion swaps travel for opacity after mount. Live version: `components/motion/LineReveal.tsx`.
```tsx
"use client";
import { useEffect, type ElementType, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, type Variants } from "framer-motion";
import { DURATION, EASE_LUXE, STAGGER } from "./ease";

export function LineReveal({ lines, as: Tag = "h2", className, delay = 0 }: { lines: ReactNode[]; as?: ElementType; className?: string; delay?: number }) {
  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <motion.span key={i} className="block overflow-hidden pb-[0.08em]" whileInView="shown" viewport={{ once: true, amount: 0.6 }}>
          <Line delay={delay + i * STAGGER.lines}>{line}</Line>
        </motion.span>
      ))}
    </Tag>
  );
}

function Line({ children, delay }: { children: ReactNode; delay: number }) {
  const reduce = useReducedMotion();
  const y = useMotionValue("110%");
  const opacity = useMotionValue(1);
  useEffect(() => { if (reduce) { y.set("0%"); opacity.set(0); } }, [reduce, y, opacity]);
  const variants: Variants = {
    shown: { y: "0%", opacity: 1, transition: { duration: reduce ? DURATION.reduced : DURATION.lineReveal, ease: EASE_LUXE, delay: reduce ? 0 : delay } },
  };
  return <motion.span className="block" style={{ y, opacity }} variants={variants}>{children}</motion.span>;
}
// <LineReveal as="h1" lines={["Find your place.", <em key="a" className="italic text-champagne">Own your landmark.</em>]} />
```

> FadeUp, Unmask and GoldRule in `components/motion/` use the same hydration-safe pattern (start values in motion values, reduced-motion swap after mount). Reuse those components rather than re-deriving them from the shorter recipes below.

## FadeUp and Stagger
```tsx
"use client";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_LUXE } from "./ease";

export function FadeUp({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduce ? 0.2 : 0.9, ease: EASE_LUXE, delay }}
    >
      {children}
    </motion.div>
  );
}
// Stagger: map children and pass delay={i * 0.08}
```

## Unmask (photos)
```tsx
"use client";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_LUXE } from "./ease";

export function Unmask({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={`overflow-hidden ${className ?? ""}`}
      initial={{ clipPath: "inset(12% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.4, ease: EASE_LUXE }}
    >
      <motion.div initial={{ scale: 1.08 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE_LUXE }}>
        {children}
      </motion.div>
    </motion.div>
  );
}
```

## Hero parallax
```tsx
"use client";
import { useRef } from "react";
import { useScroll, useTransform, useReducedMotion } from "framer-motion";

export function useHeroParallax() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "14%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.1, 1.18]);
  const textY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-18%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  return { ref, imageY, imageScale, textY, textOpacity };
}
```

## Header scroll state
```tsx
"use client";
import { useEffect, useState } from "react";
export function useScrolled(threshold = 40) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}
// header classes: "transition-[background-color,padding,box-shadow] duration-700 ease-luxe" + (scrolled ? "bg-linen/90 backdrop-blur-xl py-3" : "bg-transparent py-5")
```

## Smooth scroll (Lenis, desktop only)
```tsx
"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || touch) return;
    const lenis = new Lenis({ lerp: 0.1 });
    let id = 0;
    const raf = (time: number) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return null;
}
```

## Filter re-layout (/properties)
```tsx
<motion.ul layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
  <AnimatePresence mode="popLayout">
    {items.map((p) => (
      <motion.li key={p.slug} layout
        initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.5, ease: EASE_LUXE }}>
        <PropertyCard property={p} />
      </motion.li>
    ))}
  </AnimatePresence>
</motion.ul>
```

## Process line draw
`<motion.div className="h-px bg-gold-light origin-left" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EASE_LUXE }} />`; each step `FadeUp delay={0.3 + i * 0.3}`.

## Marquee (CSS, globals.css)
```css
@keyframes marquee { to { transform: translateX(-50%); } }
.marquee { display: flex; width: max-content; animation: marquee 40s linear infinite; }
.marquee-reverse { animation-direction: reverse; }
.marquee:hover { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .marquee { animation: none; } }
```
Render the item list twice inside `.marquee`; wrap in `overflow-hidden`.

## Intro loader (once per session)
```tsx
"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

export function IntroLoader() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (reduce || sessionStorage.getItem("dhaarvi-intro")) return;
    sessionStorage.setItem("dhaarvi-intro", "1");
    setShow(true);
    const t = setTimeout(() => setShow(false), 1200);
    return () => clearTimeout(t);
  }, [reduce]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-olive"
          exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <Image src="/brand/emblem-light.png" alt="" width={140} height={105} priority />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

## Page change (app/template.tsx)
```tsx
"use client";
import { motion } from "framer-motion";
export default function Template({ children }: { children: React.ReactNode }) {
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>{children}</motion.div>;
}
```
