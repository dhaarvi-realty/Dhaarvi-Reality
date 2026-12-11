"use client";

import { motion } from "framer-motion";
import { EASE_LUXE, usePrefersReducedMotion } from "@/components/motion";
import { DRAWINGS } from "@/lib/category-drawing";

/**
 * Original line drawings for a category without real photos, champagne on
 * olive. Plots: a layout plan (site boundary, main road with a turning
 * circle, two lanes, plots, a park with trees, compass and scale bar).
 * Commercial: a building front (office floors in a curtain-wall grid above,
 * three shopfronts with awnings and an entrance canopy below, a street tree).
 * Strokes draw in, structure first (1.6s); details fade in last. Reduced
 * motion: the finished drawing, no movement. Decorative (aria-hidden).
 */
const LAYER_DELAY = [0, 0.35, 0.7];

export function CategoryIllustration({ kind, className = "" }: { kind: "plot" | "commercial"; className?: string }) {
  const reduce = usePrefersReducedMotion();
  const strokes = DRAWINGS[kind]();
  return (
    <svg aria-hidden viewBox="0 0 400 400" fill="none" className={`text-champagne ${className}`}>
      <g stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        {strokes.map((st, i) => {
          const opacity = st.dim ? 0.45 : 0.9;
          if (reduce) return <path key={i} d={st.d} opacity={opacity} vectorEffect="non-scaling-stroke" />;
          return (
            <motion.path
              key={i}
              d={st.d}
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity }}
              transition={{
                pathLength: { duration: st.layer === 2 ? 0.9 : 1.2, delay: LAYER_DELAY[st.layer] + (i % 12) * 0.02, ease: EASE_LUXE },
                opacity: { duration: 0.4, delay: LAYER_DELAY[st.layer] },
              }}
            />
          );
        })}
      </g>
    </svg>
  );
}
