"use client";

import { motion } from "framer-motion";
import { EASE_LUXE, usePrefersReducedMotion } from "@/components/motion";

/**
 * Original line drawings for a category without real photos, champagne on
 * olive. Plots: a layout plan (site boundary, main road with a turning
 * circle, two lanes, plots, a park with trees, compass and scale bar).
 * Commercial: a building front (office floors in a curtain-wall grid above,
 * three shopfronts with awnings and an entrance canopy below, a street tree).
 * Strokes draw in, structure first (1.6s); details fade in last. Reduced
 * motion: the finished drawing, no movement. Decorative (aria-hidden).
 */
type Stroke = { d: string; layer: 0 | 1 | 2; dim?: boolean };

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const line = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}L${x2} ${y2}`;
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

function plotStrokes(): Stroke[] {
  const s: Stroke[] = [];
  // Site boundary.
  s.push({ d: "M44 74L328 52L362 142L352 334L62 352L30 206Z", layer: 0 });
  // Main road (two edges) to a turning circle with an island.
  s.push({ d: line(34, 196, 268, 196), layer: 1 }, { d: line(32, 216, 268, 216), layer: 1 });
  s.push({ d: circle(298, 206, 30), layer: 1 }, { d: circle(298, 206, 11), layer: 1, dim: true });
  // Lanes: north of the road (left) and south of it (right).
  s.push({ d: line(140, 66, 140, 196), layer: 1 }, { d: line(154, 65, 154, 196), layer: 1 });
  s.push({ d: line(204, 216, 204, 342), layer: 1 }, { d: line(218, 216, 218, 341), layer: 1 });
  // Centre line of the main road, dashed by segments.
  for (let x = 44; x < 262; x += 18) s.push({ d: line(x, 206, x + 9, 206), layer: 2, dim: true });
  // Plots: north-west block (2 rows × 3), north-east block (2 rows × 5).
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) s.push({ d: rect(54 + c * 27, 92 + r * 50, 23, 44), layer: 2 });
    for (let c = 0; c < 5; c++) s.push({ d: rect(162 + c * 30, 88 + r * 52, 26, 46), layer: 2 });
  }
  // South-west block (2 rows × 5), deeper plots.
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) s.push({ d: rect(52 + c * 30, 226 + r * 58, 26, 52), layer: 2 });
  // Park, south-east, with trees.
  s.push({ d: rect(230, 250, 104, 80), layer: 1, dim: true });
  for (const [x, y] of [[250, 270], [276, 262], [304, 274], [258, 304], [290, 300], [318, 308]]) s.push({ d: circle(x, y, 7), layer: 2, dim: true });
  // Compass rose, top right.
  s.push({ d: circle(372, 34, 15), layer: 2 }, { d: "M372 14L377 34L372 30L367 34Z", layer: 2 }, { d: line(372, 49, 372, 56), layer: 2, dim: true });
  // Scale bar, bottom left.
  s.push({ d: line(36, 378, 116, 378), layer: 2 }, { d: line(36, 372, 36, 384), layer: 2 }, { d: line(76, 374, 76, 382), layer: 2 }, { d: line(116, 372, 116, 384), layer: 2 });
  return s;
}

function commercialStrokes(): Stroke[] {
  const s: Stroke[] = [];
  // Street and pavement.
  s.push({ d: line(16, 360, 384, 360), layer: 0 }, { d: line(16, 374, 384, 374), layer: 1, dim: true });
  // Building body and parapet.
  s.push({ d: rect(70, 72, 260, 288), layer: 0 }, { d: line(64, 72, 336, 72), layer: 0 });
  // Rooftop units.
  s.push({ d: rect(108, 54, 40, 18), layer: 1 }, { d: rect(250, 48, 30, 24), layer: 1 });
  // Office floors: slabs (strong) and curtain-wall mullions (fine).
  for (const y of [120, 168, 216, 264]) s.push({ d: line(70, y, 330, y), layer: 1 });
  for (let x = 96; x < 330; x += 26) s.push({ d: line(x, 72, x, 264), layer: 2, dim: true });
  for (const y of [96, 144, 192, 240]) s.push({ d: line(70, y, 330, y), layer: 2, dim: true });
  // Signage band over the shops (blank).
  s.push({ d: rect(70, 270, 260, 12), layer: 1, dim: true });
  // Three bays: two shopfronts and the entrance between them.
  for (const [x, w] of [[80, 76], [252, 70]]) {
    s.push({ d: rect(x, 298, w, 62), layer: 1 });
    s.push({ d: line(x + w / 2, 298, x + w / 2, 360), layer: 2, dim: true });
    s.push({ d: line(x, 340, x + w, 340), layer: 2, dim: true });
    // Awning: a sloped edge with scallops.
    s.push({ d: `M${x - 4} 288L${x + w + 4} 288L${x + w} 298L${x} 298Z`, layer: 2 });
  }
  // Entrance: canopy on two posts, glass doors.
  s.push({ d: rect(166, 288, 76, 6), layer: 1 }, { d: line(172, 294, 172, 360), layer: 2 }, { d: line(236, 294, 236, 360), layer: 2 });
  s.push({ d: rect(184, 306, 40, 54), layer: 2 }, { d: line(204, 306, 204, 360), layer: 2, dim: true });
  // Street tree.
  s.push({ d: line(358, 360, 358, 322), layer: 1 }, { d: circle(358, 306, 18), layer: 2 }, { d: circle(350, 300, 9), layer: 2, dim: true });
  return s;
}

const DRAWINGS = { plot: plotStrokes, commercial: commercialStrokes };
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
