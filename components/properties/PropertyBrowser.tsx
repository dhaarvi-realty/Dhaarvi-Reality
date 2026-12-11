"use client";

import { useCallback, useEffect, useState } from "react";
import { publicPath } from "@/lib/site";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Category, Property, PropertyFilters } from "@/lib/types";
import { categoryPath, listingsIn } from "@/lib/category";
import {
  activeFacets,
  availableFilters,
  type FacetKey,
  filterLabel,
  filterProperties,
  readFilters,
  nearestAlternatives,
  resultsSummary,
} from "@/lib/filters";
import { analyticsQuery } from "@/lib/search";
import { filtersParam, track } from "@/lib/analytics";
import { whatsappHref } from "@/lib/whatsapp";
import { EASE_LUXE, DURATION } from "@/components/motion";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { CloseIcon, WhatsAppMark } from "@/components/ui/icons";
import { Filters } from "./Filters";
import { PropertyCard } from "./PropertyCard";

const DEBOUNCE_MS = 300;

/**
 * /properties: filters and the search text live in the URL (SPEC 3) and the
 * grid re-flows with Framer `layout`. Reads useSearchParams, so the page
 * renders it inside <Suspense> with <PropertyBrowserFallback> (all listings).
 */
/**
 * Which filters show. On a category page: those with data in that category
 * (no Buy/Rent on /plots, where everything is for sale), plus Type, which
 * switches page.
 */
function filtersOn(properties: Property[], category?: Category) {
  return category ? { ...availableFilters(listingsIn(category, properties)), type: true } : availableFilters(properties);
}

export function PropertyBrowser({ properties, category }: { properties: Property[]; category?: Category }) {
  const params = useSearchParams();
  const router = useRouter();
  const routePath = usePathname();
  const pathname = publicPath(routePath);

  // Normalised (?type=Apartment → apartment); the address is corrected below.
  // On a category page (/apartments …) the type comes from the page, not the URL.
  const parsed = readFilters((k) => params.get(k));
  const filters: PropertyFilters = category ? { ...parsed, type: category } : parsed;
  const on = filtersOn(properties, category);
  const results = filterProperties(properties, filters);
  // The page's own type is not a removable chip (the Type select switches page instead).
  const active = activeFacets(filters, on).filter((a) => !(category && a.key === "type"));

  const replace = useCallback(
    (next: URLSearchParams) => {
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const setParam = useCallback(
    (key: keyof PropertyFilters, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      replace(next);
    },
    [params, replace],
  );

  // A link with ?type=Apartment, ?type=villas or ?area=Kokapet: rewrite the
  // address to the canonical values (an unknown type is dropped), so the URL,
  // the chips and the dropdowns agree.
  useEffect(() => {
    const clean = readFilters((k) => params.get(k));
    const next = new URLSearchParams(params.toString());
    let changed = false;
    if (category && params.has("type")) {
      next.delete("type");
      changed = true;
    }
    for (const k of ["type", "area", "developer"] as const) {
      if (category && k === "type") continue;
      const raw = params.get(k);
      if (raw === null) continue;
      const v = clean[k];
      if (v === raw) continue;
      changed = true;
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (changed) replace(next);
  }, [params, replace, category]);

  // Search text: typed into local state, written to the URL after a pause.
  // `sentQ` is the last value this component wrote, so a URL change from
  // elsewhere (quick search, back button) replaces the text but our own
  // debounced write doesn't overwrite what the user typed meanwhile.
  const urlQ = params.get("q") ?? "";
  const [text, setText] = useState(urlQ);
  const [seenQ, setSeenQ] = useState(urlQ);
  const [sentQ, setSentQ] = useState(urlQ);
  if (urlQ !== seenQ) {
    setSeenQ(urlQ);
    if (urlQ !== sentQ) setText(urlQ);
  }

  useEffect(() => {
    const q = text.trim();
    if (q === urlQ.trim()) return;
    const timer = setTimeout(() => {
      setSentQ(q);
      setParam("q", q);
      if (q) track("search_submit", { q: analyticsQuery(q), filters: filtersParam(filters), placement: "properties" });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // `filters` is only read for the analytics event.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, urlQ, setParam]);

  const setFilter = useCallback(
    (key: keyof PropertyFilters, value: string) => {
      if (category && key === "type") {
        // On a category page the Type select switches page, keeping the other filters.
        const next = new URLSearchParams(params.toString());
        next.delete("type");
        const page = categoryPath(value);
        if (value && !page) next.set("type", value);
        const qs = next.toString();
        const base = page ?? "/properties";
        router.push(qs ? `${base}?${qs}` : base);
      } else if (key === "deal") {
        // Sale and rent budgets are different bands: a change of deal clears the budget.
        const next = new URLSearchParams(params.toString());
        if (value) next.set("deal", value);
        else next.delete("deal");
        next.delete("budget");
        replace(next);
      } else setParam(key, value);
      track("filter_change", { filter: key, value: value || "any" });
    },
    [params, replace, setParam, category, router],
  );

  const remove = (key: FacetKey) => {
    if (key === "q") {
      setText("");
      setSentQ("");
    }
    setFilter(key, "");
  };

  const clearAll = () => {
    setText("");
    setSentQ("");
    const next = new URLSearchParams();
    if (filters.sort) next.set("sort", filters.sort);
    replace(next);
    track("filter_change", { filter: "all", value: "cleared" });
  };

  return (
    <>
      <Filters properties={properties} values={filters} text={text} onText={setText} available={on} onChange={setFilter} />

      <div className="container-site mt-10 md:mt-14">
        {active.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="sr-only">Active filters:</span>
            <ul className="contents">
              {active.map(({ key, value }) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => remove(key)}
                    aria-label={`Remove filter: ${filterLabel(key, value)}`}
                    className="inline-flex items-center gap-2 rounded-sm bg-sage-tint py-2 pr-2.5 pl-3.5 text-sm text-olive transition-colors duration-500 ease-std hover:bg-olive hover:text-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 focus-visible:ring-offset-linen"
                  >
                    {filterLabel(key, value)}
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={clearAll}
              className="ml-2 rounded-sm border-b border-clay py-1 text-xs font-semibold tracking-[0.18em] text-clay uppercase transition-colors duration-500 hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-linen"
            >
              Clear all
            </button>
          </div>
        )}
        <p aria-live="polite" aria-atomic="true" className="text-[11px] font-medium tracking-tagline text-taupe uppercase">
          {resultsSummary(results.length, filters)}
        </p>
      </div>

      <div className="container-site mt-8">
        {results.length > 0 ? (
          <AnimatedGrid items={results} />
        ) : (
          <NoResults
            alternatives={nearestAlternatives(properties, filters, on).filter((a) => !(category && a.key === "type"))}
            summary={active.map((a) => filterLabel(a.key, a.value)).join(", ")}
            onRemove={remove}
            onClear={clearAll}
          />
        )}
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
export function PropertyBrowserFallback({ properties, category }: { properties: Property[]; category?: Category }) {
  const values: PropertyFilters = category ? { type: category } : {};
  const items = filterProperties(properties, values);
  return (
    <>
      <Filters
        properties={properties}
        values={values}
        text=""
        onText={() => {}}
        available={filtersOn(properties, category)}
        onChange={() => {}}
      />
      <div className="container-site mt-10 md:mt-14">
        <p className="text-[11px] font-medium tracking-tagline text-taupe uppercase">{resultsSummary(items.length, values)}</p>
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

function NoResults({
  alternatives,
  summary,
  onRemove,
  onClear,
}: {
  alternatives: { key: FacetKey; value: string; count: number }[];
  summary: string;
  onRemove: (key: FacetKey) => void;
  onClear: () => void;
}) {
  const message = summary
    ? `Hello Dhaarvi Realty, I'm looking for: ${summary}. Could you share options?`
    : "Hello Dhaarvi Realty, I'd like to know more.";
  return (
    <div className="rounded-sm border border-dashed border-espresso/20 px-6 py-16 text-center md:px-8 md:py-20">
      <p className="font-display text-3xl text-olive">No residences match.</p>
      <p className="mx-auto mt-3 max-w-xl text-taupe">
        Try one of these, or tell us what you&apos;re looking for and we&apos;ll share options that fit.
      </p>

      {alternatives.length > 0 && (
        <ul className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-3">
          {alternatives.map((a) => (
            <li key={a.key}>
              <button
                type="button"
                onClick={() => onRemove(a.key)}
                className="rounded-sm bg-white px-5 py-3 text-sm text-espresso ring-1 ring-espresso/10 transition-colors duration-500 ease-std hover:ring-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 focus-visible:ring-offset-linen"
              >
                Without {filterLabel(a.key, a.value)}:{" "}
                <span className="font-medium text-olive">{a.count === 1 ? "1 residence" : `${a.count} residences`}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <a
          href={whatsappHref(message)}
          target="_blank"
          rel="noopener noreferrer"
          data-track-area="no-results"
          className={buttonClass("primary")}
        >
          <WhatsAppMark />
          WhatsApp us
        </a>
        <ButtonLink href="/contact" variant="outline">
          Enquire
        </ButtonLink>
        <button type="button" onClick={onClear} className={buttonClass("text", "self-center")}>
          Clear all
        </button>
      </div>
    </div>
  );
}
