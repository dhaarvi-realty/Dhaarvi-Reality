"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { suggest, type Suggestion, type SuggestionKind } from "@/lib/search";
import { track } from "@/lib/analytics";

export const SEARCH_PLACEHOLDER = "Search project, developer or locality";

const KIND_LABEL: Record<SuggestionKind, string> = {
  project: "Project",
  developer: "Developer",
  area: "Area",
  type: "Type",
  bhk: "BHK",
};

/**
 * Text box with suggestions (WAI-ARIA combobox, list autocomplete).
 * Arrows move through suggestions, Enter opens the active one (a project page
 * or a filtered /properties), otherwise Enter submits the surrounding form.
 * `popup="dropdown"` floats the list under the field and Esc closes it;
 * `popup="inline"` keeps it in the flow (quick search overlay), and Esc is
 * left to the overlay.
 */
export function SearchCombobox({
  value,
  onValueChange,
  label,
  hideLabel = false,
  tone = "light",
  popup = "dropdown",
  autoFocus = false,
  onNavigate,
  inputClassName = "",
  labelClassName = "",
}: {
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  hideLabel?: boolean;
  tone?: "light" | "dark";
  popup?: "dropdown" | "inline";
  autoFocus?: boolean;
  /** Called after a suggestion is chosen (e.g. to close the overlay). */
  onNavigate?: () => void;
  inputClassName?: string;
  labelClassName?: string;
}) {
  const id = useId();
  const inputId = `${id}-input`;
  const listId = `${id}-list`;
  const router = useRouter();
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [active, setActive] = useState(-1);

  const items = useMemo(() => suggest(value), [value]);
  const open = items.length > 0 && (popup === "inline" || (focused && !dismissed));
  const dark = tone === "dark";

  function change(v: string) {
    onValueChange(v);
    setActive(-1);
    setDismissed(false);
  }

  function pick(s: Suggestion) {
    track("search_suggestion_click", { kind: s.kind, slug: s.slug });
    router.push(s.href);
    setDismissed(true);
    onNavigate?.();
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case "ArrowDown":
        if (!items.length) return;
        e.preventDefault();
        setDismissed(false);
        setActive((a) => Math.min(items.length - 1, a + 1));
        break;
      case "ArrowUp":
        if (!items.length) return;
        e.preventDefault();
        setActive((a) => Math.max(-1, a - 1));
        break;
      case "Enter":
        if (open && active >= 0) {
          e.preventDefault();
          pick(items[active]);
        }
        break;
      case "Escape":
        if (popup === "dropdown" && open) {
          e.preventDefault();
          e.stopPropagation();
          setDismissed(true);
          setActive(-1);
        } else if (popup === "dropdown" && value) {
          e.preventDefault();
          change("");
        }
        break;
    }
  }

  // Light panels: the same focus ring as the dropdowns beside it. Dark overlay: the underline turns solid champagne and doubles.
  const focus = dark
    ? "focus-visible:border-champagne focus-visible:shadow-[0_1px_0_0_var(--champagne)]"
    : "focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-white";
  const inline = popup === "inline";

  return (
    <div className="relative">
      <label htmlFor={inputId} className={hideLabel ? "sr-only" : labelClassName}>
        {label}
      </label>
      <input
        id={inputId}
        name="q"
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${id}-opt-${active}` : undefined}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="search"
        placeholder={SEARCH_PLACEHOLDER}
        // Only inside the quick search dialog, which the user has just opened.
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => change(e.target.value)}
        onKeyDown={onKey}
        onFocus={(e) => {
          setFocused(true);
          // Small screens: lift the field to the top so the suggestions aren't under the keyboard.
          if (popup === "dropdown" && window.matchMedia("(max-width: 1023px)").matches) {
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            e.currentTarget.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
          }
        }}
        onBlur={() => setFocused(false)}
        className={`w-full rounded-sm bg-transparent focus-visible:outline-none ${dark ? "rounded-none" : "scroll-mt-28"} ${focus} ${inputClassName}`}
      />

      <p aria-live="polite" className="sr-only">
        {value.trim() ? (items.length ? `${items.length} suggestions. Use the arrow keys to choose.` : "No suggestions.") : ""}
      </p>

      <ul
        id={listId}
        role="listbox"
        aria-label="Suggestions"
        hidden={!open}
        data-lenis-prevent
        className={
          popup === "dropdown"
            ? "absolute top-full left-0 z-40 mt-4 max-h-96 w-full overflow-auto rounded-sm bg-white py-2 shadow-raised sm:w-[min(34rem,calc(100vw-3rem))]"
            : "mt-6 border-t border-champagne/20"
        }
      >
        {items.map((s, i) => {
          const isActive = i === active;
          return (
            <li
              key={`${s.kind}-${s.slug}`}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={isActive}
              // Keep focus in the input so the click lands before blur closes the list.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(s)}
              onPointerMove={() => setActive(i)}
              className={`flex cursor-pointer items-center justify-between gap-4 ${
                inline ? "border-b border-champagne/20 px-2 py-4" : "px-5 py-3"
              } ${dark ? (isActive ? "bg-olive-deep" : "") : isActive ? "bg-sage-tint" : ""}`}
            >
              <span className="min-w-0">
                <span className={`block font-display leading-tight text-pretty ${inline ? "text-2xl" : "text-xl"} ${dark ? "text-linen" : "text-olive"}`}>
                  {s.label}
                </span>
                <span className={`mt-0.5 block text-sm text-pretty ${dark ? "text-linen" : "text-taupe"}`}>{s.detail}</span>
              </span>
              <span className={`shrink-0 text-[10px] font-medium tracking-[0.2em] uppercase ${dark ? "text-champagne" : "text-clay"}`}>
                {KIND_LABEL[s.kind]}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
