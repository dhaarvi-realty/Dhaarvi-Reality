"use client";

import { useRef } from "react";
import { useReducedMotion, useScroll, useTransform } from "framer-motion";

/** Hero parallax (SPEC 6): image scale 1.1 + y up to 14%; text rises -18% and fades. */
export function useHeroParallax() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "14%"]);
  // Starts at 1.1 either way so server and client render the same first frame;
  // reduced motion just never changes it.
  const imageScale = useTransform(scrollYProgress, [0, 1], reduce ? [1.1, 1.1] : [1.1, 1.18]);
  const textY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-18%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);
  return { ref, imageY, imageScale, textY, textOpacity };
}
