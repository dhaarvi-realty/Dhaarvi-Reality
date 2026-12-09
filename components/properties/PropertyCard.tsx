import Link from "next/link";
import type { Property } from "@/lib/types";
import { developerBySlug } from "@/content/developers";
import { areaBySlug } from "@/content/areas";
import { formatPrice, formatSqft, placeLine, possessionYear } from "@/lib/format";
import { ArrowIcon } from "@/components/ui/Button";
import { cardCoverOf } from "@/content/properties";
import { ProjectCover } from "./ProjectArt";
import { KIND_LABEL } from "@/components/home/Photo";

/** Configuration · sq.ft, skipping what isn't known. */
function specs(p: Property): string {
  return [p.configuration, formatSqft(p.areaSqft)].filter(Boolean).join(" · ");
}

/**
 * Listing card (dhaarvi-ui components.md): 4:3 photo (or the branded project
 * card) with type and developer badges and an olive price strip; name, area,
 * specs, possession. The whole card is one link; hover zooms the image only.
 * Without a photo the developer badge is dropped: the project card shows it.
 */
export function PropertyCard({ property: p, sizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" }: { property: Property; sizes?: string }) {
  const developer = developerBySlug(p.developer);
  const area = areaBySlug(p.area);
  const cover = cardCoverOf(p);
  const photo = !!cover;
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
            <span className="shrink-0 rounded-sm bg-linen px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">{p.type}</span>
            {p.status && (
              <span className="min-w-0 truncate rounded-sm bg-champagne px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">{p.status}</span>
            )}
          </div>
        )}
        {photo && (
          <div className="absolute bottom-0 left-0 bg-olive/80 px-5 py-3 text-linen">
            <p className="font-display text-xl leading-tight">{formatPrice(p.priceMin, p.priceMax)}</p>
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
        <p className="mt-5 border-y border-espresso/10 py-3 text-sm text-espresso">{specs(p)}</p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <div>
            {/* Without a photo there's no price strip, so the price leads here. */}
            {!photo && <p className="font-display text-xl leading-tight text-olive">{formatPrice(p.priceMin, p.priceMax)}</p>}
            {p.possession ? (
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
