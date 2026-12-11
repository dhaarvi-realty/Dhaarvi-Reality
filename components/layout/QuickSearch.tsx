"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { areas } from "@/content/areas";
import { developers } from "@/content/developers";
import { countByArea, countByDeveloper } from "@/content/properties";
import { analyticsQuery } from "@/lib/search";
import { propertiesHref } from "@/lib/filters";
import { track } from "@/lib/analytics";
import { DURATION, EASE_LUXE } from "@/components/motion";
import { SearchCombobox } from "@/components/search/SearchCombobox";
import { CloseIcon } from "@/components/ui/icons";
import { useModal } from "./useModal";

/**
 * Full-screen olive search, opened from the header icon or the "/" key.
 * Suggestions sit inline under the field; Enter without a highlighted
 * suggestion shows every match on /properties. Esc closes and focus returns
 * to where it was. Loaded on first use, so it costs nothing until then.
 */
export default function QuickSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  useModal(open, panel, onClose, "input");

  const panelMotion = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: DURATION.reduced } }
    : {
        initial: { clipPath: "inset(0% 0% 100% 0%)" },
        animate: { clipPath: "inset(0% 0% 0% 0%)" },
        exit: { clipPath: "inset(0% 0% 100% 0%)" },
        transition: { duration: 0.8, ease: EASE_LUXE },
      };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          data-lenis-prevent
          className="fixed inset-0 z-50 overflow-y-auto bg-olive text-linen"
          {...panelMotion}
        >
          <Panel onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Mounted per opening, so the field starts empty each time. */
function Panel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    track("search_submit", { q: analyticsQuery(q), placement: "quick_search" });
    router.push(propertiesHref({ q }));
    onClose();
  }

  const linkClass =
    "flex items-baseline justify-between gap-4 rounded-sm border-b border-champagne/20 py-3 font-display text-2xl text-linen transition-colors duration-500 ease-std hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne motion-reduce:transition-none";
  const count = (n: number) => (
    <span className="font-body text-[11px] tracking-[0.2em] text-champagne uppercase">{n === 1 ? "1 project" : `${n} projects`}</span>
  );

  return (
    <>
      <div className="container-site flex items-center justify-between py-5 lg:py-7">
        <p className="flex items-center gap-4 text-[11px] font-medium tracking-tagline text-champagne uppercase">
          <span aria-hidden className="h-px w-8 bg-champagne" />
          Search
        </p>
        <button
          type="button"
          aria-label="Close search"
          onClick={onClose}
          className="-mr-2 grid h-11 w-11 place-items-center rounded-sm text-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="container-site pt-8 pb-16 md:pt-16">
        <form action="/properties" method="get" role="search" onSubmit={submit} className="max-w-4xl">
          <SearchCombobox
            label="Search projects, developers and areas"
            hideLabel
            tone="dark"
            popup="inline"
            value={q}
            onValueChange={setQ}
            onNavigate={onClose}
            inputClassName="border-b border-champagne/40 pb-4 font-display text-[clamp(2rem,5vw,3.75rem)] leading-tight text-linen placeholder:text-linen/60"
          />
          <p className="mt-4 text-sm text-linen">
            Enter shows every match · <kbd className="font-body">Esc</kbd> closes
          </p>
        </form>

        {!q.trim() && (
          <div className="mt-14 grid grid-cols-1 max-w-4xl gap-12 md:grid-cols-2">
            <nav aria-label="Areas">
              <p className="text-[11px] font-medium tracking-tagline text-champagne uppercase">Areas</p>
              <ul className="mt-4">
                {areas
                  .filter((a) => countByArea(a.slug) > 0)
                  .map((a) => (
                    <li key={a.slug}>
                      <Link href={`/properties?area=${a.slug}`} onClick={onClose} className={linkClass}>
                        {a.name}
                        {count(countByArea(a.slug))}
                      </Link>
                    </li>
                  ))}
              </ul>
            </nav>
            <nav aria-label="Developers">
              <p className="text-[11px] font-medium tracking-tagline text-champagne uppercase">Developers</p>
              <ul className="mt-4">
                {developers
                  .filter((d) => countByDeveloper(d.slug) > 0)
                  .map((d) => (
                    <li key={d.slug}>
                      <Link href={`/properties?developer=${d.slug}`} onClick={onClose} className={linkClass}>
                        {d.name}
                        {count(countByDeveloper(d.slug))}
                      </Link>
                    </li>
                  ))}
              </ul>
            </nav>
          </div>
        )}
      </div>
    </>
  );
}
