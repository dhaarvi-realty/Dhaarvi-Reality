"use client";

import { useEffect, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { DURATION, EASE_LUXE } from "./ease";
import { EARLY_VIEWPORT } from "./FadeUp";

/**
 * Photo settle: the image is fully visible from the first paint (no clip,
 * no fade) and eases from 1.05 to 1 inside its frame, starting before it
 * scrolls into view. Reduced motion: no movement.
 */
export function Unmask({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const scale = useMotionValue(1.05);

  useEffect(() => {
    if (reduce) scale.set(1);
  }, [reduce, scale]);

  return (
    <div className={`overflow-hidden ${className ?? ""}`}>
      <motion.div
        className="relative h-full w-full"
        style={{ scale }}
        whileInView={reduce ? undefined : { scale: 1 }}
        viewport={EARLY_VIEWPORT}
        transition={{ duration: DURATION.unmask, ease: EASE_LUXE }}
      >
        {children}
      </motion.div>
    </div>
  );
}
