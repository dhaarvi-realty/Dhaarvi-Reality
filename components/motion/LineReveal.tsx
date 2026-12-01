"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { DURATION, EASE_LUXE, STAGGER } from "./ease";

/**
 * Heading lines rise out of an overflow-hidden mask, 0.12s apart.
 * The full text is in the HTML from the start; only its visibility animates.
 * Reduced motion: 0.2s opacity only.
 *
 * In-view is measured on the heading itself, not on each line: a line pushed
 * 110% down inside its overflow-hidden mask is fully clipped, so an observer
 * on the line would never fire.
 */
export function LineReveal({
  lines,
  as: Tag = "h2",
  className,
}: {
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <Line index={i} show={inView}>
            {line}
          </Line>
        </span>
      ))}
    </Tag>
  );
}

function Line({ children, index, show }: { children: ReactNode; index: number; show: boolean }) {
  const reduce = useReducedMotion();
  const y = useMotionValue("110%");
  const opacity = useMotionValue(1);

  // Reduced motion: no travel, start transparent instead.
  useEffect(() => {
    if (reduce) {
      y.set("0%");
      opacity.set(0);
    }
  }, [reduce, y, opacity]);

  useEffect(() => {
    if (!show) return;
    const transition = {
      duration: reduce ? DURATION.reduced : DURATION.lineReveal,
      ease: EASE_LUXE,
      delay: reduce ? 0 : index * STAGGER.lines,
    };
    const a = animate(y, "0%", transition);
    const b = animate(opacity, 1, transition);
    return () => {
      a.stop();
      b.stop();
    };
  }, [show, reduce, index, y, opacity]);

  return (
    <motion.span className="block" style={{ y, opacity }}>
      {children}
    </motion.span>
  );
}
