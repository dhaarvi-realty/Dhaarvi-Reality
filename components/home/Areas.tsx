import Image from "next/image";
import { EMBLEM_SIZES } from "@/lib/emblem";
import Link from "next/link";
import type { Area } from "@/lib/types";
import { areas } from "@/content/areas";
import { countByArea, properties } from "@/content/properties";
import { plural } from "@/lib/format";
import { FadeUp, Unmask } from "@/components/motion";
import { ArrowIcon } from "@/components/ui/Button";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";

/**
 * Bento placement (12 cols on desktop; 2 cols on mobile), six areas:
 *   A A A A A A B B B C C C
 *   A A A A A A D D D D D D
 *   E E E E E E F F F F F F
 * On mobile A is 2×2, B and C share a row, and D, E, F each take a full row.
 * A tile with `image` shows it under a bottom-weighted olive gradient (plus
 * `imageCaption` top-left when the image is a project render). Without one it
 * is typographic: olive tiles carry the emblem watermark, white tiles a
 * hairline frame.
 */
const TILES = [
  { cls: "col-span-2 row-span-2 lg:col-span-6 lg:row-span-2", sizes: "(min-width: 1024px) 50vw, 100vw", big: true, dark: true },
  { cls: "col-span-1 lg:col-span-3", sizes: "(min-width: 1024px) 25vw, 50vw", dark: false },
  { cls: "col-span-1 lg:col-span-3", sizes: "(min-width: 1024px) 25vw, 50vw", dark: false },
  { cls: "col-span-2 lg:col-span-6", sizes: "(min-width: 1024px) 50vw, 100vw", dark: true },
  { cls: "col-span-2 lg:col-span-6", sizes: "(min-width: 1024px) 50vw, 100vw", dark: false, wide: true },
  { cls: "col-span-2 lg:col-span-6", sizes: "(min-width: 1024px) 50vw, 100vw", dark: true, wide: true },
];

/** Localities with listings in this area, e.g. "Budvel · Gaganpahad". */
function localities(slug: string) {
  const names = properties.filter((p) => p.area === slug).flatMap((p) => p.locality.split(/,\s*/));
  return [...new Set(names)].filter((n) => !/^near /i.test(n)).slice(0, 4).join(" · ");
}

function Tile({ area, index }: { area: Area; index: number }) {
  const t = TILES[index % TILES.length];
  const count = countByArea(area.slug);
  const dark = t.dark || !!area.image;
  const places = localities(area.slug);
  return (
    <li className={t.cls}>
      <Link
        href={`/properties?area=${area.slug}`}
        className="group block h-full rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-sand"
      >
        <Unmask className={`relative h-full rounded-sm ${dark ? "bg-olive" : "bg-white"}`}>
          {area.image ? (
            <>
              <Photo image={area.image} sizes={t.sizes} zoom />
              {/* Darkest behind the text (bottom), lighter above so the photo still reads. */}
              <div className="absolute inset-0 bg-linear-to-t from-olive/90 via-olive/70 to-olive/30" />
              <div className="absolute inset-0 bg-olive/0 transition-colors duration-700 ease-luxe group-hover:bg-olive/15 motion-reduce:transition-none" />
              {area.imageCaption && (
                <p className="absolute top-5 left-5 max-w-[calc(100%-5.5rem)] rounded-sm bg-olive/80 px-2 py-1 text-[10px] leading-snug font-medium tracking-[0.12em] text-linen uppercase md:top-7 md:left-7 md:max-w-[calc(100%-7rem)] md:text-[11px]">
                  {area.imageCaption}
                </p>
              )}
            </>
          ) : dark ? (
            <div
              aria-hidden
              className="pointer-events-none absolute -right-[10%] -bottom-[20%] w-[70%] max-w-[min(520px,var(--emblem-max))] opacity-[0.07] transition-transform duration-[1400ms] ease-luxe group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            >
              <Image src="/brand/emblem-light.png" alt="" width={566} height={426} sizes={EMBLEM_SIZES} className="h-auto w-full" />
            </div>
          ) : (
            <div aria-hidden className="pointer-events-none absolute inset-2 border border-olive/10 transition-colors duration-700 ease-luxe group-hover:border-clay/40 md:inset-3" />
          )}
          <div className="absolute inset-0 flex flex-col justify-end p-5 md:p-7">
            <p className={`text-[10px] font-medium tracking-tagline uppercase md:text-[11px] ${dark ? "text-champagne" : "text-tagline-light"}`}>
              {count > 0 ? plural(count, "project") : "Enquire"}
            </p>
            <p
              className={`mt-2 font-display leading-[1.05] ${dark ? "text-linen" : "text-olive"} ${
                t.big ? "text-4xl md:text-6xl" : "text-xl break-words md:text-3xl"
              }`}
            >
              {area.name}
            </p>
            {/* Localities slide up on hover/focus (desktop); always shown on the big and wide tiles. */}
            {places && (
              <p
                className={`mt-3 max-w-[40ch] text-sm leading-snug transition-[opacity,transform] duration-700 ease-luxe ${
                  dark ? "text-sand" : "text-taupe"
                } ${
                  t.big || ("wide" in t && t.wide)
                    ? ""
                    : "hidden lg:block lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-visible:translate-y-0 lg:group-focus-visible:opacity-100"
                }`}
              >
                {places}
              </p>
            )}
            <span
              className={`absolute top-5 right-5 grid h-9 w-9 place-items-center rounded-full ring-1 transition-colors duration-500 md:top-7 md:right-7 ${
                dark
                  ? "text-champagne ring-champagne/50 group-hover:bg-champagne group-hover:text-olive"
                  : "text-clay ring-clay/40 group-hover:bg-clay group-hover:text-linen"
              }`}
            >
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
              {`The ${areas.length} Hyderabad areas where we represent projects today. Choose one to see what's there.`}
            </p>
          </FadeUp>
        </div>
        <ul className="mt-16 grid auto-rows-[180px] grid-cols-2 gap-3 md:mt-20 md:auto-rows-[220px] md:gap-4 lg:auto-rows-[240px] lg:grid-cols-12">
          {areas.map((a, i) => (
            <Tile key={a.slug} area={a} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
