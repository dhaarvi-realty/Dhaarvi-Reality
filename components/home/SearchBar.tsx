import { developers } from "@/content/developers";
import { areas } from "@/content/areas";
import { BUDGET_BANDS, PROPERTY_TYPES } from "@/lib/format";
import { FadeUp } from "@/components/motion";
import { Select } from "@/components/ui/Select";

/**
 * Section 3: search panel overlapping the hero by 64px. A plain GET form to
 * /properties, so it works before hydration too (filter names match SPEC 3).
 */
export function SearchBar({ overlap = true }: { /** Pull up over the hero edge (homepage only). */ overlap?: boolean }) {
  return (
    <div className={`relative z-30 ${overlap ? "-mt-16" : ""}`}>
      <div className="container-site">
        <FadeUp>
          <form
            action="/properties"
            method="get"
            role="search"
            aria-label="Search properties"
            className="grid grid-cols-2 rounded-sm bg-white shadow-raised lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]"
          >
            {[
              { name: "developer", label: "Developer", options: developers.map((d) => ({ value: d.slug, label: d.name })) },
              { name: "area", label: "Area", options: areas.map((a) => ({ value: a.slug, label: a.name })) },
              { name: "type", label: "Type", options: PROPERTY_TYPES.map(({ value, label }) => ({ value, label })) },
              { name: "budget", label: "Budget", options: BUDGET_BANDS.map(({ value, label }) => ({ value, label })) },
            ].map((f, i) => (
              <div
                key={f.name}
                className={`px-5 py-4 lg:px-7 lg:py-6 ${i % 2 === 0 ? "border-r" : "lg:border-r"} ${
                  i < 2 ? "border-b lg:border-b-0" : ""
                } border-espresso/10`}
              >
                <Select name={f.name} label={f.label} options={f.options} emptyText="Options arrive with listings" />
              </div>
            ))}
            <button
              type="submit"
              className="group col-span-2 flex items-center justify-center gap-3 rounded-b-sm bg-clay px-10 py-5 text-xs font-semibold tracking-[0.18em] text-linen uppercase transition-colors duration-500 ease-std hover:bg-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 lg:col-span-1 lg:rounded-r-sm lg:rounded-bl-none"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="7" cy="7" r="5" />
                <path d="m11 11 3.5 3.5" />
              </svg>
              Search
            </button>
          </form>
        </FadeUp>
      </div>
    </div>
  );
}
