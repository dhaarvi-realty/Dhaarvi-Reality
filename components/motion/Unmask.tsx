"use client";

import { useEffect, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { DURATION, EASE_LUXE } from "./ease";

const HIDDEN = "inset(12% 0% 0% 0%)";
const SHOWN = "inset(0% 0% 0% 0%)";

/**
 * Photo reveal: clip-path opens from the top while the image settles from
 * 1.08 to 1. Reduced motion: 0.2s opacity only.
 */
export function Unmask({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const clipPath = useMotionValue(HIDDEN);
  const scale = useMotionValue(1.08);
  const opacity = useMotionValue(1);

  useEffect(() => {
    if (reduce) {
      clipPath.set(SHOWN);
      scale.set(1);
      opacity.set(0);
    }
  }, [reduce, clipPath, scale, opacity]);

  const transition = { duration: reduce ? DURATION.reduced : DURATION.unmask, ease: EASE_LUXE };

  return (
    <motion.div
      className={`overflow-hidden ${className ?? ""}`}
      style={{ clipPath, opacity }}
      whileInView={{ clipPath: SHOWN, opacity: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={transition}
    >
      <motion.div
        className="relative h-full w-full"
        style={{ scale }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={transition}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
