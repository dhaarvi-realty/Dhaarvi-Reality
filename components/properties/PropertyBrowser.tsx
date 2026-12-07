"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Property, PropertyFilters } from "@/lib/types";
import { availableFilters, filterProperties, FILTER_KEYS, hasActiveFilters } from "@/lib/filters";
import { EASE_LUXE, DURATION } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import { Filters } from "./Filters";
import { PropertyCard } from "./PropertyCard";

/**
 * /properties: filters live in the URL (SPEC 3) and the grid re-flows with
 * Framer `layout`. Reads useSearchParams, so the page renders it inside
 * <Suspense> with <PropertyGrid> (all listings) as the fallback.
 */
export function PropertyBrowser({ properties }: { properties: Property[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters: PropertyFilters = Object.fromEntries(
    FILTER_KEYS.map((k) => [k, params.get(k) ?? undefined]).filter(([, v]) => v),
  );
  const on = availableFilters(properties);
  const results = filterProperties(properties, filters);

  const setFilter = useCallback(
    (key: keyof PropertyFilters, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );
  const clear = useCallback(() => router.replace(pathname, { scroll: false }), [pathname, router]);

  return (
    <>
      <Filters properties={properties} values={filters} available={on} onChange={setFilter} />
      <div className="container-site mt-12 flex flex-wrap items-center justify-between gap-4 md:mt-16">
        <p aria-live="polite" className="text-[11px] font-medium tracking-tagline text-taupe uppercase">
          {results.length === 1 ? "1 residence" : `${results.length} residences`}
        </p>
        {hasActiveFilters(filters, on) && (
          <button
            type="button"
            onClick={clear}
            className="rounded-sm border-b border-clay py-1 text-xs font-semibold tracking-[0.18em] text-clay uppercase transition-colors duration-500 hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-linen"
          >
            Clear filters
          </button>
        )}
      </div>
      <div className="container-site mt-8">
        {results.length > 0 ? <AnimatedGrid items={results} /> : <NoResults onClear={clear} />}
      </div>
    </>
  );
}

/** Filter re-layout (dhaarvi-motion recipe). Reduced motion: 0.2s fade, no re-flow or scale. */
function AnimatedGrid({ items }: { items: Property[] }) {
  const reduce = useReducedMotion();
  const transition = { duration: reduce ? DURATION.reduced : 0.5, ease: EASE_LUXE };
  const hidden = reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 };
  return (
    <motion.ul layout={!reduce} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((p) => (
          <motion.li
            key={p.slug}
            layout={!reduce}
            initial={hidden}
            animate={{ opacity: 1, scale: 1 }}
            exit={hidden}
            transition={transition}
          >
            <PropertyCard property={p} />
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}

/**
 * Suspense fallback: the same layout with no filters applied, so the
 * prerendered HTML lists every listing and nothing shifts when the URL is read.
 */
export function PropertyBrowserFallback({ properties }: { properties: Property[] }) {
  const items = filterProperties(properties, {});
  return (
    <>
      <Filters properties={properties} values={{}} available={availableFilters(properties)} onChange={() => {}} />
      <div className="container-site mt-12 md:mt-16">
        <p className="text-[11px] font-medium tracking-tagline text-taupe uppercase">
          {items.length === 1 ? "1 residence" : `${items.length} residences`}
        </p>
      </div>
      <div className="container-site mt-8">
        <PropertyGrid items={items} />
      </div>
    </>
  );
}

/** Plain grid of cards (no motion). */
export function PropertyGrid({ items }: { items: Property[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {items.map((p) => (
        <li key={p.slug}>
          <PropertyCard property={p} />
        </li>
      ))}
    </ul>
  );
}

function NoResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="rounded-sm border border-dashed border-espresso/20 px-8 py-20 text-center">
      <p className="font-display text-3xl text-olive">No residences match.</p>
      <p className="mt-3 text-taupe">Try fewer filters, or tell us what you&apos;re looking for and we&apos;ll share options first.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={onClear}
          className="group inline-flex items-center justify-center gap-3 rounded-sm px-6 py-4 text-xs font-semibold tracking-[0.18em] text-olive uppercase ring-1 ring-olive transition-colors duration-500 ease-std hover:bg-olive hover:text-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 focus-visible:ring-offset-linen"
        >
          Clear filters
        </button>
        <ButtonLink href="/contact">Enquire</ButtonLink>
      </div>
    </div>
  );
}
