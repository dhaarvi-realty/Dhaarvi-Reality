"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { DURATION, EASE_LUXE } from "./ease";

/**
 * Thin gold-light rule that draws in from the left (scaleX 0→1, 1.6s).
 * `vertical` draws top to bottom instead. Decorative only.
 */
export function GoldRule({
  className = "",
  vertical = false,
  delay = 0,
}: {
  className?: string;
  vertical?: boolean;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const scale = useMotionValue(0);
  const opacity = useMotionValue(1);

  useEffect(() => {
    if (reduce) {
      scale.set(1);
      opacity.set(0);
    }
  }, [reduce, scale, opacity]);

  const axis = vertical ? { scaleY: scale } : { scaleX: scale };
  const target = vertical ? { scaleY: 1, opacity: 1 } : { scaleX: 1, opacity: 1 };

  return (
    <motion.div
      aria-hidden
      className={`bg-gold-light ${vertical ? "w-px origin-top" : "h-px origin-left"} ${className}`}
      style={{ ...axis, opacity }}
      whileInView={target}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: reduce ? DURATION.reduced : 1.6, ease: EASE_LUXE, delay: reduce ? 0 : delay }}
    />
  );
}
