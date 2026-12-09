"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";

/** `count`: results this option gives, shown at the right of the list. */
export type Option = { value: string; label: string; count?: number };

const noop = () => () => {};
/** False in the server HTML and during hydration, true once React runs in the browser. */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * Accessible custom select (button + listbox). Keyboard: Enter/Space/Arrows
 * open; Arrows/Home/End move; Enter/Space choose; Esc closes; letters jump.
 * Submits through a hidden input, so it works inside a plain GET form. Until
 * JavaScript runs it is a styled native <select>, so forms work without JS.
 */
export function Select({
  name,
  label,
  options,
  anyLabel = "Any",
  emptyText,
  variant = "panel",
  value: controlled,
  onChange,
  invalid = false,
  describedBy,
  defaultValue = "",
}: {
  name: string;
  label: string;
  options: Option[];
  anyLabel?: string;
  /** Shown in the list when there are no options yet. */
  emptyText?: string;
  variant?: "panel" | "field";
  value?: string;
  onChange?: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const buttonId = `${id}-button`;
  const listId = `${id}-list`;
  const all: Option[] = [{ value: "", label: anyLabel }, ...options];

  const [internal, setInternal] = useState(defaultValue);
  const value = controlled ?? internal;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const hydrated = useHydrated();
  const selectedIndex = Math.max(0, all.findIndex((o) => o.value === value));
  const selected = all[selectedIndex];

  function openList() {
    setActive(selectedIndex);
    setOpen(true);
  }
  function close(focusButton = true) {
    setOpen(false);
    if (focusButton) button.current?.focus();
  }
  function choose(i: number) {
    const v = all[i].value;
    if (controlled === undefined) setInternal(v);
    onChange?.(v);
    close();
  }

  // Focus the list when it opens; close on outside pointer.
  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the active option in view.
  useEffect(() => {
    if (open) list.current?.querySelector(`#${CSS.escape(`${id}-opt-${active}`)}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  function onButtonKey(e: KeyboardEvent) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
    }
  }

  function onListKey(e: KeyboardEvent) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(all.length - 1, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(all.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        if (e.key.length === 1) {
          const ch = e.key.toLowerCase();
          const start = active + 1;
          const order = [...all.slice(start), ...all.slice(0, start)];
          const hit = order.find((o) => o.label.toLowerCase().replace(/^\[placeholder\]\s*/, "").startsWith(ch));
          if (hit) setActive(all.indexOf(hit));
        }
    }
  }

  const trigger =
    variant === "panel"
      ? "flex w-full items-center justify-between gap-3 py-1 text-left text-[15px] text-espresso"
      : `flex w-full items-center justify-between gap-3 border-b bg-transparent py-3 text-left text-base text-espresso transition-colors duration-500 ${
          invalid ? "border-clay" : "border-espresso/20 hover:border-espresso/40"
        }`;

  return (
    <div ref={root} className="relative">
      <span
        id={labelId}
        className={
          variant === "panel"
            ? "block text-[10px] font-medium tracking-[0.2em] text-clay uppercase"
            : "block text-[11px] font-medium tracking-tagline text-tagline-light uppercase"
        }
      >
        {label}
      </span>
      {!hydrated ? (
        <span className="relative mt-1.5 block">
          <select
            name={name}
            defaultValue={value}
            aria-labelledby={labelId}
            aria-describedby={describedBy}
            className={`${trigger} appearance-none rounded-sm pr-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-white ${value ? "" : "text-taupe"}`}
          >
            {all.map((o) => (
              <option key={o.value || "any"} value={o.value}>
                {o.count != null && o.value ? `${o.label} (${o.count})` : o.label}
              </option>
            ))}
          </select>
          <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute top-1/2 right-0 h-3 w-3 -translate-y-1/2 text-clay" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="m2 4 4 4 4-4" />
          </svg>
        </span>
      ) : (
        <>
          <input type="hidden" name={name} value={value} />
          <button
            ref={button}
            id={buttonId}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listId}
            aria-labelledby={`${labelId} ${buttonId}`}
            aria-describedby={describedBy}
            onClick={() => (open ? close(false) : openList())}
            onKeyDown={onButtonKey}
            className={`${trigger} mt-1.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-white`}
          >
            <span className={`truncate ${value ? "" : "text-taupe"}`}>{selected.label}</span>
            <svg
              aria-hidden
              viewBox="0 0 12 12"
              className={`h-3 w-3 shrink-0 text-clay transition-transform duration-500 ease-luxe ${open ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="m2 4 4 4 4-4" />
            </svg>
          </button>

          {open && (
            <ul
              ref={list}
              id={listId}
              role="listbox"
              tabIndex={-1}
              aria-labelledby={labelId}
              aria-activedescendant={`${id}-opt-${active}`}
              onKeyDown={onListKey}
              data-lenis-prevent
              className="absolute top-full left-0 z-40 mt-3 max-h-72 min-w-full overflow-auto rounded-sm bg-white py-2 shadow-raised focus:outline-none sm:min-w-64"
            >
              {all.map((o, i) => {
                const isSelected = i === selectedIndex;
                return (
                  <li
                    key={o.value || "any"}
                    id={`${id}-opt-${i}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => choose(i)}
                    onPointerMove={() => setActive(i)}
                    className={`flex cursor-pointer items-center justify-between gap-4 px-4 py-2.5 text-sm ${
                      isSelected ? "bg-olive text-linen" : i === active ? "bg-sage-tint text-olive" : "text-espresso"
                    } ${isSelected && i === active ? "ring-2 ring-inset ring-champagne" : ""}`}
                  >
                    <span className="whitespace-nowrap">{o.label}</span>
                    {o.count != null && o.value !== "" && (
                      <span className="ml-auto text-xs tabular-nums">
                        {o.count}
                        <span className="sr-only">{o.count === 1 ? " result" : " results"}</span>
                      </span>
                    )}
                    {isSelected && (
                      <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 text-champagne" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="m2 6.5 2.5 2.5L10 3" />
                      </svg>
                    )}
                  </li>
                );
              })}
              {options.length === 0 && emptyText && (
                <li role="presentation" className="px-4 pt-2 pb-1 text-xs text-taupe">
                  {emptyText}
                </li>
              )}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
