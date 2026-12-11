"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { properties } from "@/content/properties";
import { developers } from "@/content/developers";
import { areas } from "@/content/areas";
import { filterOptions, propertiesHref, withCounts } from "@/lib/filters";
import { analyticsQuery } from "@/lib/search";
import { filtersParam, track } from "@/lib/analytics";
import type { PropertyFilters } from "@/lib/types";
import { FadeUp } from "@/components/motion";
import { Select } from "@/components/ui/Select";
import { SearchCombobox } from "@/components/search/SearchCombobox";
import { SearchIcon } from "@/components/ui/icons";

type Fields = Pick<PropertyFilters, "q" | "developer" | "area" | "type" | "beds">;
const SELECTS = ["developer", "area", "type", "beds"] as const;

const ALL_OPTIONS = {
  developer: developers.map((d) => ({ value: d.slug, label: d.name })),
  area: areas.map((a) => ({ value: a.slug, label: a.name })),
  type: filterOptions(properties).types,
  beds: filterOptions(properties).beds,
};
const LABELS = { developer: "Developer", area: "Area", type: "Type", beds: "BHK" };

/**
 * Section 3: search panel overlapping the hero. Text search with suggestions
 * plus Developer, Area, Type and BHK; each dropdown shows how many projects
 * an option gives with the other choices, and hides options that give none.
 * A plain GET form to /properties, so it also works before (or without) JavaScript.
 */
export function SearchBar({ overlap = true }: { /** Pull up over the hero edge (homepage only). */ overlap?: boolean }) {
  const router = useRouter();
  const [fields, setFields] = useState<Fields>({});
  const set = (key: keyof Fields, value: string) => setFields((f) => ({ ...f, [key]: value || undefined }));

  function submit(e: FormEvent) {
    e.preventDefault();
    track("search_submit", { q: analyticsQuery(fields.q ?? ""), filters: filtersParam(fields), placement: "search_bar" });
    router.push(propertiesHref(fields));
  }

  return (
    <div className={`relative z-30 ${overlap ? "-mt-16" : ""}`}>
      <div className="container-site">
        <FadeUp>
          <form
            action="/properties"
            method="get"
            role="search"
            aria-label="Search properties"
            onSubmit={submit}
            className="grid grid-cols-2 gap-px rounded-sm bg-espresso/10 shadow-raised lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto]"
          >
            <div className="col-span-2 rounded-t-sm bg-white px-5 py-4 lg:col-span-1 lg:rounded-l-sm lg:rounded-tr-none lg:px-7 lg:py-6">
              <SearchCombobox
                label="Search"
                labelClassName="block text-[10px] font-medium tracking-[0.2em] text-clay uppercase"
                value={fields.q ?? ""}
                onValueChange={(v) => set("q", v)}
                inputClassName="mt-1.5 py-1 text-[15px] text-espresso placeholder:text-taupe"
              />
            </div>
            {SELECTS.map((key) => (
              <div key={key} className="bg-white px-5 py-4 lg:px-6 lg:py-6">
                <Select
                  name={key}
                  label={LABELS[key]}
                  options={withCounts(properties, fields, key, ALL_OPTIONS[key])}
                  value={fields[key] ?? ""}
                  onChange={(v) => set(key, v)}
                />
              </div>
            ))}
            <button
              type="submit"
              className="group col-span-2 flex items-center justify-center gap-3 rounded-b-sm bg-clay px-10 py-5 text-xs font-semibold tracking-[0.12em] text-linen uppercase transition-colors duration-500 ease-std hover:bg-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 lg:col-span-1 lg:rounded-r-sm lg:rounded-bl-none"
            >
              <SearchIcon className="h-4 w-4" />
              Search
            </button>
          </form>
        </FadeUp>
      </div>
    </div>
  );
}
