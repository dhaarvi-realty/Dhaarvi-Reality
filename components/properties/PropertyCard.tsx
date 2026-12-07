import Link from "next/link";
import type { Property } from "@/lib/types";
import { developerBySlug } from "@/content/developers";
import { areaBySlug } from "@/content/areas";
import { formatPrice, formatSqft, plural } from "@/lib/format";
import { ArrowIcon } from "@/components/ui/Button";
import { Photo } from "@/components/home/Photo";

/** Beds · baths · sq.ft, skipping what isn't known; falls back to the configuration line. */
function specs(p: Property): string[] {
  const out = [
    p.bedrooms != null ? plural(p.bedrooms, "bed") : undefined,
    p.bathrooms != null ? plural(p.bathrooms, "bath") : undefined,
    formatSqft(p.areaSqft),
  ].filter((s): s is string => !!s);
  return out.length ? out : [p.configuration];
}

/**
 * Listing card (dhaarvi-ui components.md): 4:3 photo with type and developer
 * badges and an olive price strip; name, area, specs, possession. The whole
 * card is one link; hover zooms the photo only.
 */
export function PropertyCard({ property: p, sizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" }: { property: Property; sizes?: string }) {
  const developer = developerBySlug(p.developer);
  const area = areaBySlug(p.area);
  return (
    <Link
      href={`/properties/${p.slug}`}
      className="group flex h-full flex-col rounded-sm bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-linen"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-sm">
        <Photo image={p.coverImage} sizes={sizes} zoom />
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
          <span className="shrink-0 rounded-sm bg-linen px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">{p.type}</span>
          {developer && (
            <span className="min-w-0 truncate rounded-sm bg-sage-tint px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">
              {developer.name}
            </span>
          )}
        </div>
        <p className="absolute bottom-0 left-0 bg-olive/70 px-5 py-3 font-display text-xl text-linen">{formatPrice(p.priceMin, p.priceMax)}</p>
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-7">
        <h3 className="font-display text-2xl leading-tight text-olive transition-colors duration-500 group-hover:text-clay">{p.name}</h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-taupe">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
          {area?.name ?? "[PLACEHOLDER] Area"}
        </p>
        <p className="mt-5 flex flex-wrap border-y border-espresso/10 py-3 text-sm text-espresso">
          {specs(p).map((s, i) => (
            <span key={s} className={i > 0 ? "border-l border-espresso/10 pl-3 ml-3" : ""}>
              {s}
            </span>
          ))}
        </p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <div>
            <p className="text-[10px] font-medium tracking-[0.2em] text-taupe uppercase">Possession</p>
            <p className="mt-1 text-sm text-espresso">{p.possession}</p>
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
