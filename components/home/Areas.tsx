import Link from "next/link";
import type { Area } from "@/lib/types";
import { areas } from "@/content/areas";
import { countByArea } from "@/content/properties";
import { plural } from "@/lib/format";
import { FadeUp, Unmask } from "@/components/motion";
import { ArrowIcon } from "@/components/ui/Button";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";

/**
 * Bento placement (12 cols × 3 rows of 260px on desktop; 2 cols on mobile):
 *   A A A A A A B B B C C C
 *   A A A A A A D D D D D D
 *   E E E E F F F F F F F F
 */
const TILES = [
  { cls: "col-span-2 row-span-2 lg:col-span-6 lg:row-span-2", sizes: "(min-width: 1024px) 50vw, 100vw", big: true },
  { cls: "col-span-1 lg:col-span-3", sizes: "(min-width: 1024px) 25vw, 50vw" },
  { cls: "col-span-1 lg:col-span-3", sizes: "(min-width: 1024px) 25vw, 50vw" },
  { cls: "col-span-2 lg:col-span-6", sizes: "(min-width: 1024px) 50vw, 100vw" },
  { cls: "col-span-1 lg:col-span-4", sizes: "(min-width: 1024px) 33vw, 50vw" },
  { cls: "col-span-1 lg:col-span-8", sizes: "(min-width: 1024px) 66vw, 50vw" },
];

function Tile({ area, index }: { area: Area; index: number }) {
  const t = TILES[index % TILES.length];
  const count = countByArea(area.slug);
  return (
    <li className={t.cls}>
      <Link
        href={`/properties?area=${area.slug}`}
        className="group block h-full rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-sand"
      >
        <Unmask className="relative h-full rounded-sm">
          <Photo image={area.image} sizes={t.sizes} zoom />
          <div className="absolute inset-0 bg-olive/55 transition-colors duration-700 ease-luxe group-hover:bg-olive/65" />
          <div className="absolute inset-0 flex flex-col justify-end p-5 md:p-7">
            <p className="text-[10px] font-medium tracking-tagline text-champagne uppercase md:text-[11px]">
              {count > 0 ? plural(count, "residence") : "Enquire"}
            </p>
            <p className={`mt-2 font-display leading-[1.05] text-linen ${t.big ? "text-4xl md:text-5xl" : "text-xl break-words md:text-3xl"}`}>
              {area.name}
            </p>
            {/* Pitch slides up on hover/focus (desktop); always shown on the big tile. */}
            <p
              className={`mt-3 max-w-[36ch] text-sm leading-snug text-sand transition-[opacity,transform] duration-700 ease-luxe ${
                t.big
                  ? ""
                  : "hidden lg:block lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-visible:translate-y-0 lg:group-focus-visible:opacity-100"
              }`}
            >
              {area.pitch}
            </p>
            <span className="absolute top-5 right-5 grid h-9 w-9 place-items-center rounded-full text-champagne ring-1 ring-champagne/50 transition-colors duration-500 group-hover:bg-champagne group-hover:text-olive md:top-7 md:right-7">
              <ArrowIcon />
            </span>
          </div>
        </Unmask>
      </Link>
    </li>
  );
}

/** Section 8: bento grid of mixed tile sizes. */
export function Areas() {
  return (
    <section aria-label="Areas we know" className="bg-sand py-24 md:py-36">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeading number="04" tone="sand" eyebrow="Locations" title={["Areas", "we know."]} />
          </div>
          <FadeUp className="lg:col-span-4 lg:col-start-9 lg:pb-3">
            <p className="text-base leading-relaxed text-espresso">
              [PLACEHOLDER] One line introducing the areas Dhaarvi covers.
            </p>
          </FadeUp>
        </div>
        <ul className="mt-16 grid auto-rows-[180px] grid-cols-2 gap-3 md:mt-20 md:auto-rows-[240px] md:gap-4 lg:auto-rows-[260px] lg:grid-cols-12">
          {areas.slice(0, TILES.length).map((a, i) => (
            <Tile key={a.slug} area={a} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
