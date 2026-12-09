import type { CSSProperties } from "react";
import Link from "next/link";
import { developers } from "@/content/developers";
import { countByDeveloper } from "@/content/properties";
import type { Developer, DeveloperLogo } from "@/lib/types";
import { Stagger } from "@/components/motion";
import { Eyebrow } from "./SectionHeading";

/**
 * Optical sizing: logos get the same visual weight rather than the same
 * height, so a long wordmark isn't tiny next to a square mark. Each logo is
 * sized to a common area, then held between a minimum and maximum height and a
 * maximum width. Returns the desktop height in px; mobile uses 80% of it.
 */
const LOGO_AREA = 4400; // px², e.g. 132 × 33
const LOGO_MIN_H = 22;
const LOGO_MAX_H = 46;
const LOGO_MAX_W = 150;

export function logoHeight({ width, height }: DeveloperLogo): number {
  const aspect = width / height;
  const h = Math.sqrt(LOGO_AREA / aspect);
  return Math.round(Math.min(LOGO_MAX_H, LOGO_MAX_W / aspect, Math.max(LOGO_MIN_H, h)));
}

/**
 * Section 4: the developers Dhaarvi is an authorised sales partner for, each
 * linking to its projects. With a logo file (content/developers.ts) the logo
 * is shown, tinted taupe until hover/focus unless `logoMode: "original"`;
 * without one, the name is set as a Cormorant wordmark.
 */
export function Partners() {
  const listed = developers.filter((d) => countByDeveloper(d.slug) > 0);
  if (listed.length === 0) return null;
  return (
    <section aria-label="Developer partners" className="bg-linen pt-24 pb-16 md:pt-32 md:pb-20">
      <div className="container-site grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-3">
          <Eyebrow>Authorised sales partner for</Eyebrow>
        </div>
        <Stagger
          as="ul"
          itemAs="li"
          className="grid grid-cols-2 gap-px bg-olive/10 ring-1 ring-olive/10 lg:col-span-9 lg:grid-cols-5 [&>*:last-child:nth-child(odd)]:col-span-2 lg:[&>*:last-child:nth-child(odd)]:col-span-1"
        >
          {listed.map((d) => (
            <PartnerCell key={d.slug} developer={d} count={countByDeveloper(d.slug)} />
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function PartnerCell({ developer: d, count }: { developer: Developer; count: number }) {
  const projects = count === 1 ? "1 project" : `${count} projects`;
  return (
    <Link
      href={`/properties?developer=${d.slug}`}
      aria-label={`${d.name}: ${projects}`}
      className="group flex h-full min-h-28 flex-col items-center justify-center gap-3 bg-linen px-4 py-5 text-center transition-colors duration-500 ease-std hover:bg-white focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay motion-reduce:transition-none"
    >
      {/* Two lines tall for every partner, so the counts line up across the row. */}
      <span className="flex min-h-13 items-center justify-center">
        {d.logo ? (
          <PartnerLogo logo={d.logo} mode={d.logoMode ?? "tinted"} />
        ) : (
          <span className="font-display text-xl leading-tight text-balance text-olive transition-colors duration-500 ease-std group-hover:text-clay group-focus-visible:text-clay motion-reduce:transition-none">
            {d.name}
          </span>
        )}
      </span>
      <span aria-hidden className="text-[10px] font-medium tracking-[0.2em] text-taupe uppercase">
        {projects}
      </span>
    </Link>
  );
}

/**
 * The official file, untouched. "tinted": a taupe silhouette (CSS mask of the
 * same file) sits over it and fades out on hover/focus, 0.5s ease-luxe,
 * instant with reduced motion. Needs a transparent background (SVG or PNG).
 */
function PartnerLogo({ logo, mode }: { logo: DeveloperLogo; mode: "tinted" | "original" }) {
  const style = {
    "--logo-h": `${logoHeight(logo)}px`,
    aspectRatio: `${logo.width} / ${logo.height}`,
  } as CSSProperties;
  const size = "relative block h-[calc(var(--logo-h)*0.8)] max-w-full md:h-(--logo-h)";
  return (
    <span className={size} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG/PNG logo at its own ratio; next/image adds nothing here */}
      <img
        src={logo.src}
        alt=""
        width={logo.width}
        height={logo.height}
        loading="lazy"
        decoding="async"
        className={`h-full w-full object-contain ${
          mode === "tinted"
            ? "opacity-0 transition-opacity duration-500 ease-luxe group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
            : ""
        }`}
      />
      {mode === "tinted" && (
        <span
          aria-hidden
          className="absolute inset-0 bg-taupe transition-opacity duration-500 ease-luxe group-hover:opacity-0 group-focus-visible:opacity-0 motion-reduce:transition-none"
          style={{
            maskImage: `url("${logo.src}")`,
            WebkitMaskImage: `url("${logo.src}")`,
            maskSize: "contain",
            WebkitMaskSize: "contain",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskPosition: "center",
            WebkitMaskPosition: "center",
          }}
        />
      )}
    </span>
  );
}
