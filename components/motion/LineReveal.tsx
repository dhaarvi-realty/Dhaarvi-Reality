"use client";

import { useEffect, type CSSProperties, type ElementType, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, type Variants } from "framer-motion";
import { EARLY_VIEWPORT } from "./FadeUp";
import { DURATION, EASE_LUXE, STAGGER } from "./ease";

/**
 * Heading lines rise out of an overflow-hidden mask, 0.12s apart.
 * The full text is in the HTML from the start; only its visibility animates.
 * Reduced motion: 0.2s opacity only.
 *
 * whileInView sits on the overflow-hidden wrapper, never on the moving line:
 * a line pushed 110% down inside its mask is fully clipped, so an observer on
 * the line itself would never fire. The wrapper's "shown" state propagates to
 * the line through variants.
 */
export function LineReveal({
  lines,
  as: Tag = "h2",
  className,
  delay = 0,
  instant = false,
}: {
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
  /** Extra delay before the first line, in seconds. */
  delay?: number;
  /**
   * Above the fold: CSS (globals.css .enter-line) from first paint, no
   * hydration wait. Visible from the first frame (transform only, no mask), so
   * the heading can be painted as LCP straight away.
   */
  instant?: boolean;
}) {
  if (instant) {
    return (
      <Tag className={className}>
        {lines.map((line, i) => (
          <span key={i} className="block pb-[0.08em]">
            <span className="enter-line block" style={{ "--enter-delay": `${delay + i * STAGGER.lines}s` } as CSSProperties}>
              {line}
            </span>
          </span>
        ))}
      </Tag>
    );
  }
  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <motion.span
          key={i}
          className="block overflow-hidden pb-[0.08em]"
          whileInView="shown"
          viewport={EARLY_VIEWPORT}
        >
          <Line delay={delay + i * STAGGER.lines}>{line}</Line>
        </motion.span>
      ))}
    </Tag>
  );
}

function Line({ children, delay }: { children: ReactNode; delay: number }) {
  const reduce = useReducedMotion();
  // Start values live in motion values so server HTML and the first client
  // render match; reduced motion swaps travel for opacity after mount.
  const y = useMotionValue("110%");
  const opacity = useMotionValue(1);

  useEffect(() => {
    if (reduce) {
      y.set("0%");
      opacity.set(0);
    }
  }, [reduce, y, opacity]);

  const variants: Variants = {
    shown: {
      y: "0%",
      opacity: 1,
      transition: {
        duration: reduce ? DURATION.reduced : DURATION.lineReveal,
        ease: EASE_LUXE,
        delay: reduce ? 0 : delay,
      },
    },
  };

  return (
    <motion.span className="block" style={{ y, opacity }} variants={variants}>
      {children}
    </motion.span>
  );
}
