import Image from "next/image";
import { EMBLEM_SIZES } from "@/lib/emblem";
import type { Property } from "@/lib/types";
import { developerBySlug } from "@/content/developers";
import { areaBySlug } from "@/content/areas";
import { cardCoverOf, coverOf } from "@/content/properties";
import { Photo } from "@/components/home/Photo";

/**
 * Branded project card: stands in for a project photo until real photography
 * arrives (never a stock photo under a real project's name). Olive field,
 * champagne inset frame, faint emblem watermark, developer · area eyebrow
 * and the project name in Cormorant. Fills its positioned parent and scales
 * its type with the container, so one component serves cards, featured rows
 * and the gallery. `zoom` adds the slow card-hover zoom to the watermark.
 * Plots add a fine plot-grid motif, commercial spaces a row of building
 * lines, in champagne hairlines above the text.
 */
export function ProjectArt({
  property: p,
  zoom = false,
  place = "bottom",
  align = "start",
  priority = false,
  className = "",
}: {
  property: Property;
  zoom?: boolean;
  /** Above the fold (property page): load the watermark straight away. */
  priority?: boolean;
  /** Where the text sits; "top" keeps it clear of a panel overlapping the bottom edge. */
  place?: "top" | "bottom";
  /** "end" right-aligns the text, keeping it clear of a panel overlapping the left side. */
  align?: "start" | "end";
  className?: string;
}) {
  const developer = developerBySlug(p.developer)?.name;
  const motif = p.type === "Plot" ? "plot" : p.type === "Commercial" ? "commercial" : undefined;
  const area = areaBySlug(p.area)?.name;
  const eyebrow = [developer, area].filter(Boolean).join(" · ");
  // Last word in italic champagne, like the accent line of the big headings.
  const words = p.name.split(" ");
  const last = words.length > 1 ? words.pop() : undefined;

  return (
    <div
      role="img"
      aria-label={`${p.name}${eyebrow ? `, ${eyebrow}` : ""}`}
      className={`@container absolute inset-0 isolate overflow-hidden bg-olive ${className}`}
    >
      {/* Emblem watermark, bottom right */}
      <div
        aria-hidden
        className={`pointer-events-none absolute -bottom-[18%] -z-10 w-[78%] max-w-[min(566px,var(--emblem-max))] opacity-[0.07] ${align === "end" ? "-left-[12%]" : "-right-[12%]"} ${
          zoom
            ? "transition-transform duration-[1400ms] ease-luxe group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            : ""
        }`}
      >
        <Image
          src="/brand/emblem-light.png"
          alt=""
          width={566}
          height={426}
          sizes={EMBLEM_SIZES}
          preload={priority}
          // Never lazy: every card shares this one file (cached after the first),
          // and a lazy copy would make Next misreport the page header's eager
          // watermark (same file, same URL) as a lazy LCP image. Low priority
          // unless this card is the page's LCP.
          loading={priority ? undefined : "eager"}
          fetchPriority={priority ? "high" : "low"}
          className="h-auto w-full"
        />
      </div>
      {motif && <Motif kind={motif} />}
      {/* Soft light from the top left so the field isn't flat */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_0%_0%,var(--olive-deep)_0%,transparent_60%)] opacity-60" />
      {/* Champagne inset frame */}
      <div aria-hidden className="pointer-events-none absolute inset-[clamp(0.625rem,3cqw,1.75rem)] border border-champagne/35" />

      <div
        aria-hidden
        className={`absolute inset-x-[clamp(1.5rem,8cqw,4.5rem)] ${
          place === "top" ? "top-[clamp(1.5rem,9cqw,4.5rem)]" : "bottom-[clamp(1.5rem,9cqw,4.5rem)]"
        } ${align === "end" ? "flex flex-col items-end text-right" : ""}`}
      >
        {eyebrow && (
          <p className="flex items-center gap-3 text-[clamp(10px,2.4cqw,11px)] font-medium tracking-tagline text-champagne uppercase">
            <span className="h-px w-[clamp(1rem,5cqw,2rem)] shrink-0 bg-current" />
            {eyebrow}
          </p>
        )}
        <p className="mt-[clamp(0.5rem,2.5cqw,1.25rem)] max-w-[12ch] font-display text-[clamp(1.75rem,9cqw,4.75rem)] leading-[1.02] text-balance text-linen">
          {words.join(" ")} {last && <em className="text-champagne italic">{last}</em>}
        </p>
      </div>
    </div>
  );
}

/** The project's cover: its first real photo, or the branded project card. Fills its positioned parent. */
export function ProjectCover({
  property: p,
  sizes,
  zoom = false,
  preload = false,
  place,
  align,
  labelClass,
  label = true,
  card = false,
}: {
  property: Property;
  sizes: string;
  zoom?: boolean;
  preload?: boolean;
  place?: "top" | "bottom";
  align?: "start" | "end";
  /** Where a render's "Artist's impression" label sits (see Photo). */
  labelClass?: string;
  /** False when the parent shows the image kind itself. */
  label?: boolean;
  /** On a listing card: falls back to the card-only image (`cardImage`). */
  card?: boolean;
}) {
  const cover = card ? cardCoverOf(p) : coverOf(p);
  return cover ? (
    <Photo image={cover} sizes={sizes} zoom={zoom} preload={preload} labelClass={labelClass} label={label} />
  ) : (
    <ProjectArt property={p} zoom={zoom} place={place} align={align} />
  );
}

/**
 * Small square category thumbnail (Home "Beyond homes" cards): olive field,
 * champagne inset frame and the category motif, centred. Decorative. `zoom`
 * adds the slow card-hover zoom to the motif (off with reduced motion).
 */
export function CategoryArt({ kind, zoom = false, className = "" }: { kind: "plot" | "commercial"; zoom?: boolean; className?: string }) {
  return (
    <div aria-hidden className={`relative isolate overflow-hidden rounded-sm bg-olive ${className}`}>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_0%_0%,var(--olive-deep)_0%,transparent_60%)] opacity-60" />
      <div
        className={`absolute inset-0 grid place-items-center ${
          zoom
            ? "transition-transform duration-[1400ms] ease-luxe group-hover:scale-105 group-focus-within:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-within:scale-100"
            : ""
        }`}
      >
        <Motif kind={kind} className="w-[62%] text-champagne opacity-70" />
      </div>
      <div className="pointer-events-none absolute inset-[6px] border border-champagne/35" />
    </div>
  );
}

/**
 * Category motif in champagne hairlines, upper right inside the frame (the
 * text sits at the bottom left). Plot: a layout of plots either side of a
 * road. Commercial: building outlines with floor lines on a baseline.
 */
function Motif({ kind, className }: { kind: "plot" | "commercial"; className?: string }) {
  const common =
    className ??
    "pointer-events-none absolute top-[clamp(1.25rem,7cqw,3.5rem)] right-[clamp(1.25rem,7cqw,3.5rem)] -z-[5] w-[52%] text-champagne opacity-40";
  if (kind === "plot") {
    const plots: { x: number; y: number }[] = [];
    for (let c = 0; c < 6; c++) for (const y of [0, 42, 104, 146]) plots.push({ x: c * 40, y });
    return (
      <svg aria-hidden viewBox="-1 -1 242 190" className={common} fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {plots.map((r) => (
          <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width="36" height="38" vectorEffect="non-scaling-stroke" />
        ))}
        <path d="M0 88h240M0 98h240" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  }
  const towers = [
    { x: 0, w: 44, h: 110 },
    { x: 52, w: 36, h: 170 },
    { x: 96, w: 52, h: 140 },
    { x: 156, w: 34, h: 186 },
    { x: 198, w: 42, h: 96 },
  ];
  return (
    <svg aria-hidden viewBox="-1 -1 242 192" className={common} fill="none" stroke="currentColor" strokeWidth="1">
      {towers.map((t) => (
        <g key={t.x}>
          <rect x={t.x} y={190 - t.h} width={t.w} height={t.h} vectorEffect="non-scaling-stroke" />
          {Array.from({ length: Math.floor(t.h / 16) - 1 }, (_, i) => (
            <path key={i} d={`M${t.x + 6} ${190 - t.h + 14 + i * 16}h${t.w - 12}`} strokeOpacity="0.6" vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      ))}
      <path d="M-1 190h242" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
