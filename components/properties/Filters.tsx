"use client";

import type { Property, PropertyFilters } from "@/lib/types";
import { type AvailableFilters, filterOptions, SORT_OPTIONS } from "@/lib/filters";
import { developers } from "@/content/developers";
import { areas } from "@/content/areas";
import { Select, type Option } from "@/components/ui/Select";

type Field = { key: keyof PropertyFilters; label: string; anyLabel?: string; options: Option[] };

/** Keeps a value from the URL selectable even if no listing has it (e.g. an area tile with 0 listings). */
function withCurrent(options: Option[], current: string | undefined, all: Option[]): Option[] {
  if (!current || options.some((o) => o.value === current)) return options;
  const known = all.find((o) => o.value === current);
  return known ? [...options, known] : options;
}

/**
 * Filter panel under the page header (white, raised, like the homepage search
 * bar). Only filters with data behind them render: budget, beds, possession
 * and sort appear automatically once listings carry those values.
 */
export function Filters({
  properties,
  values,
  available,
  onChange,
}: {
  properties: Property[];
  values: PropertyFilters;
  available: AvailableFilters;
  onChange: (key: keyof PropertyFilters, value: string) => void;
}) {
  const opts = filterOptions(properties);
  const allAreas = areas.map((a) => ({ value: a.slug, label: a.name }));
  const allDevelopers = developers.map((d) => ({ value: d.slug, label: d.name }));
  const areaOptions = allAreas.filter((a) => properties.some((p) => p.area === a.value));
  const developerOptions = allDevelopers.filter((d) => properties.some((p) => p.developer === d.value));

  const fields: Field[] = [
    available.type && { key: "type", label: "Type", options: opts.types },
    available.area && { key: "area", label: "Area", options: withCurrent(areaOptions, values.area, allAreas) },
    available.developer && { key: "developer", label: "Developer", options: withCurrent(developerOptions, values.developer, allDevelopers) },
    available.budget && { key: "budget", label: "Budget", options: opts.budget },
    available.beds && { key: "beds", label: "Bedrooms", options: opts.beds },
    available.possession && { key: "possession", label: "Possession", options: opts.possession },
    available.sort && { key: "sort", label: "Sort", anyLabel: "Featured", options: SORT_OPTIONS },
  ].filter((f): f is Field => !!f);

  return (
    <div className="relative z-30 -mt-12 md:-mt-16">
      <div className="container-site">
        <div
          role="group"
          aria-label="Filter properties"
          className="grid grid-cols-2 gap-px rounded-sm bg-espresso/10 shadow-raised md:grid-cols-3"
        >
          {fields.map((f, i) => (
            <div
              key={f.key}
              className={`bg-white px-5 py-4 lg:px-7 lg:py-6 ${fields.length % 2 === 1 && i === fields.length - 1 ? "col-span-2 md:col-span-1" : ""}`}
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
