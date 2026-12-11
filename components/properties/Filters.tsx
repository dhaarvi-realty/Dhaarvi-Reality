"use client";

import type { Property, PropertyFilters } from "@/lib/types";
import { type AvailableFilters, DEAL_OPTIONS, filterOptions, SORT_DEFAULT_LABEL, sortOptions, withCounts } from "@/lib/filters";
import { developers } from "@/content/developers";
import { areas } from "@/content/areas";
import { Select, type Option } from "@/components/ui/Select";
import { SearchIcon } from "@/components/ui/icons";
import { SEARCH_PLACEHOLDER } from "@/components/search/SearchCombobox";

type Field = { key: keyof PropertyFilters; label: string; anyLabel?: string; options: Option[] };

/**
 * Filter panel under the page header (white, raised, like the homepage search
 * bar): a search box, then the dropdowns. Only filters with data behind them
 * render (budget appears once listings carry prices). Each option shows how
 * many residences it gives with the other filters; options giving none are
 * hidden unless selected.
 */
export function Filters({
  properties,
  values,
  text,
  onText,
  available,
  onChange,
}: {
  properties: Property[];
  values: PropertyFilters;
  /** Search box text (debounced into `q` by the parent). */
  text: string;
  onText: (value: string) => void;
  available: AvailableFilters;
  onChange: (key: keyof PropertyFilters, value: string) => void;
}) {
  const opts = filterOptions(properties, values.deal);
  const count = (key: Exclude<keyof PropertyFilters, "sort">, options: Option[]) => withCounts(properties, values, key, options);

  const candidates: (Field | false)[] = [
    available.type && { key: "type", label: "Type", options: count("type", opts.types) },
    available.area && { key: "area", label: "Area", options: count("area", areas.map((a) => ({ value: a.slug, label: a.name }))) },
    available.developer && {
      key: "developer",
      label: "Developer",
      options: count("developer", developers.map((d) => ({ value: d.slug, label: d.name }))),
    },
    available.budget && { key: "budget", label: "Budget", options: count("budget", opts.budget) },
    available.beds && { key: "beds", label: "BHK", options: count("beds", opts.beds) },
    available.possession && { key: "possession", label: "Possession", options: count("possession", opts.possession) },
    { key: "sort", label: "Sort", anyLabel: SORT_DEFAULT_LABEL, options: sortOptions(available) },
  ];
  // A field whose options all give nothing (e.g. sale budgets when only rents have figures) is left out.
  const fields = candidates.filter((f): f is Field => !!f && (f.key === "sort" || f.options.length > 0));
  // The last cell stretches to close the row: 2 columns on phones, 3 from md.
  const cells = fields.length + (available.deal ? 1 : 0);
  const lastSpan = [cells % 2 === 1 ? "col-span-2" : "", ["md:col-span-1", "md:col-span-3", "md:col-span-2"][cells % 3]].join(" ");

  return (
    <div className="relative z-30 -mt-12 md:-mt-16">
      <div className="container-site">
        <div
          role="group"
          aria-label="Filter properties"
          className="grid grid-cols-2 gap-px rounded-sm bg-espresso/10 shadow-raised md:grid-cols-3"
        >
          <div className="col-span-full rounded-t-sm bg-white px-4 py-4 sm:px-5 lg:px-7 lg:py-5">
            <label htmlFor="properties-q" className="block text-[10px] font-medium tracking-[0.2em] text-clay uppercase">
              Search
            </label>
            <div className="mt-1.5 flex items-center gap-3">
              <SearchIcon className="h-4 w-4 shrink-0 text-clay" />
              <input
                id="properties-q"
                type="search"
                value={text}
                onChange={(e) => onText(e.target.value)}
                placeholder={SEARCH_PLACEHOLDER}
                autoComplete="off"
                enterKeyHint="search"
                className="w-full rounded-sm bg-transparent py-1 text-[15px] text-espresso placeholder:text-taupe focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-white [&::-webkit-search-cancel-button]:hidden"
              />
            </div>
          </div>
          {available.deal && (
            <div className="bg-white px-4 py-4 sm:px-5 lg:px-7 lg:py-6">
              <DealToggle value={values.deal ?? ""} onChange={(v) => onChange("deal", v)} />
            </div>
          )}
          {fields.map((f, i) => (
            <div
              key={f.key}
              className={`bg-white px-4 py-4 sm:px-5 lg:px-7 lg:py-6 ${i === fields.length - 1 ? lastSpan : ""}`}
            >
              <Select
                name={f.key}
                label={f.label}
                anyLabel={f.anyLabel}
                options={f.options}
                value={values[f.key] ?? ""}
                onChange={(v) => onChange(f.key, v)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Buy / Rent: a three-way toggle (All, Buy, Rent). Shown only when a rent
 * listing exists (lib/filters availableFilters().deal). Rent switches the
 * budget to monthly bands (the parent clears the budget on change).
 */
function DealToggle({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const choices = [{ value: "", label: "All" }, ...DEAL_OPTIONS];
  return (
    <div role="radiogroup" aria-labelledby="deal-label">
      <span id="deal-label" className="block text-[10px] font-medium tracking-[0.2em] text-clay uppercase">
        Buy / Rent
      </span>
      <div className="mt-1.5 flex gap-1">
        {choices.map((c) => {
          const on = c.value === value;
          return (
            <button
              key={c.value || "all"}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(c.value)}
              className={`min-h-8 rounded-sm px-2.5 text-[11px] font-medium tracking-[0.16em] uppercase transition-colors duration-500 ease-std focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
                on ? "bg-olive text-linen" : "text-espresso hover:bg-sand"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
