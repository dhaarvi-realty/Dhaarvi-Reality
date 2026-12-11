import Link from "next/link";
import type { Property } from "@/lib/types";
import { developerBySlug } from "@/content/developers";
import { areaBySlug } from "@/content/areas";
import { placeLine, possessionYear } from "@/lib/format";
import { categoryTag, isCommercial, keyLine, priceLine } from "@/lib/category";
import { ArrowIcon } from "@/components/ui/Button";
import { cardCoverOf } from "@/content/properties";
import { ProjectCover } from "./ProjectArt";
import { KIND_LABEL } from "@/components/home/Photo";

/** Dev-only sample badge (the text lives in the sample file, so it never ships). */
function SampleBadge({ text }: { text: string }) {
  return <span className="rounded-sm bg-clay px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-linen uppercase">{text}</span>;
}

/**
 * Listing card (dhaarvi-ui components.md): 4:3 photo (or the branded project
 * card) with type and developer badges and an olive price strip; name, area,
 * specs, possession. The whole card is one link; hover zooms the image only.
 * Without a photo the developer badge is dropped: the project card shows it.
 * Plots and commercial spaces carry a champagne category tag ("Plots",
 * "For rent") and their own key line (lib/category.ts keyLine).
 */
export function PropertyCard({ property: p, sizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" }: { property: Property; sizes?: string }) {
  const developer = developerBySlug(p.developer);
  const area = areaBySlug(p.area);
  const cover = cardCoverOf(p);
  const photo = !!cover;
  const tag = categoryTag(p);
  const price = priceLine(p);
  const specs = keyLine(p);
  return (
    <Link
      href={`/properties/${p.slug}`}
      className="group flex h-full flex-col rounded-sm bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-linen"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-sm">
        {/* The image kind ("Artist's impression") goes inside the price strip below,
            so no label sits over the building. */}
        <ProjectCover property={p} sizes={sizes} zoom card label={false} />
        {/* Branded card: tags on the olive art. Photo card: nothing over the building
            (type and developer move to the line above the name). */}
        {!photo && (
          <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3 md:inset-x-5 md:top-5">
            {tag ? (
              <span className="shrink-0 rounded-sm bg-champagne px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">{tag}</span>
            ) : (
              <span className="shrink-0 rounded-sm bg-linen px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">{p.type}</span>
            )}
            {p.devSample ? (
              <SampleBadge text={p.devSample} />
            ) : (
              p.status && (
                <span className="min-w-0 truncate rounded-sm bg-champagne px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">{p.status}</span>
              )
            )}
          </div>
        )}
        {photo && (
          <div className="absolute bottom-0 left-0 bg-olive/80 px-5 py-3 text-linen">
            {tag && <p className="mb-2 text-[10px] leading-none font-medium tracking-[0.16em] text-champagne uppercase md:text-[11px]">{tag}</p>}
            <p className="font-display text-xl leading-tight">{price}</p>
            {cover?.imageKind && (
              <p className="mt-1 text-[10px] leading-none font-medium tracking-[0.16em] uppercase md:text-[11px]">{KIND_LABEL[cover.imageKind]}</p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-7">
        {photo && (
          <p className="mb-3 text-[11px] leading-relaxed font-medium tracking-[0.2em] text-tagline-light uppercase">
            {[p.type, developer?.name].filter(Boolean).join(" · ")}
          </p>
        )}
        <h3 className="font-display text-2xl leading-tight text-olive transition-colors duration-500 group-hover:text-clay">{p.name}</h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-taupe">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
          {placeLine(p.locality, area?.name)}
        </p>
        {specs && <p className="mt-5 border-y border-espresso/10 py-3 text-sm text-espresso">{specs}</p>}
        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <div>
            {/* Without a photo there's no price strip, so the price leads here. */}
            {!photo && <p className="font-display text-xl leading-tight text-olive">{price}</p>}
            {isCommercial(p) && p.commercial?.availableFrom ? (
              <p className={`text-taupe ${photo ? "text-sm" : "mt-1 text-xs"}`}>Available from {p.commercial.availableFrom}</p>
            ) : p.possession ? (
              <p className={`text-taupe ${photo ? "text-sm" : "mt-1 text-xs"}`}>Possession {possessionYear(p.possession)}</p>
            ) : (
              photo && p.status && <p className="text-sm text-taupe">{p.status}</p>
            )}
          </div>
          <span className="inline-flex items-center gap-2 border-b border-clay py-1 text-xs font-semibold tracking-[0.18em] text-clay uppercase">
            View details
            <ArrowIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}
