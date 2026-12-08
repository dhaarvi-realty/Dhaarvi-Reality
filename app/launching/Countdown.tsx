"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_STD } from "@/components/motion";
import { GATE_HEADER, LAUNCH_PATH } from "@/lib/launch";

const SLOW_POLL = 60_000;
const FAST_POLL = 2_000;
/** Switch to fast polling this long before LAUNCH_AT (server time). */
const FAST_WINDOW = 120_000;

// One shared 1-second clock. null on the server and during hydration.
function subscribe(tick: () => void) {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}
const clientSecond = () => Math.floor(Date.now() / 1000);
const serverSecond = () => null;

const pad = (n: number) => String(n).padStart(2, "0");

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

/**
 * Live countdown to LAUNCH_AT. The server decides when the site opens, not
 * the visitor's clock: the page asks the server (HEAD, no-store) whether the
 * gate is still on, once a minute, then every 2s in the last 2 minutes
 * (judged by the server's Date header) and after zero. When the gate is off
 * it fades to olive and reloads into the full site.
 * Viewed directly at /launching (on .vercel.app for review) it never reloads.
 */
export function Countdown({ target }: { target: number }) {
  const reduce = useReducedMotion();
  const second = useSyncExternalStore(subscribe, clientSecond, serverSecond);
  /** Server clock minus client clock, from the Date header. */
  const [offset, setOffset] = useState(0);
  const [opening, setOpening] = useState(false);
  const [preview, setPreview] = useState(false);
  const stopped = useRef(false);

  useEffect(() => {
    // Shown at its own URL: a review copy, not the gate.
    const isPreview = window.location.pathname === LAUNCH_PATH;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let skew = 0;

    async function poll() {
      if (stopped.current) return;
      try {
        const sent = Date.now();
        const res = await fetch(window.location.href, { method: "HEAD", cache: "no-store", credentials: "same-origin" });
        const received = Date.now();
        const date = res.headers.get("date");
        if (date) {
          // Date has 1s resolution; +500ms centres it.
          skew = Date.parse(date) + 500 - (sent + received) / 2;
          setOffset(skew);
        }
        if (isPreview) {
          setPreview(true);
          return; // one poll for the clock offset is enough
        }
        if (res.ok && !res.headers.has(GATE_HEADER)) {
          stopped.current = true;
          setOpening(true);
          return;
        }
      } catch {
        // Offline or a blip: try again on the next tick.
      }
      const remaining = target - (Date.now() + skew);
      const delay = remaining > FAST_WINDOW ? Math.min(SLOW_POLL, remaining - FAST_WINDOW) : FAST_POLL;
      timer = setTimeout(poll, Math.max(FAST_POLL, delay));
    }

    poll();
    return () => {
      stopped.current = true;
      clearTimeout(timer);
    };
  }, [target]);

  const remaining = second === null ? null : target - (second * 1000 + offset);
  const p = remaining === null ? null : parts(remaining);
  const units: [string, number | undefined][] = [
    ["Days", p?.days],
    ["Hours", p?.hours],
    ["Minutes", p?.minutes],
    ["Seconds", p?.seconds],
  ];
  const done = remaining !== null && remaining <= 0;

  // Screen readers: a once-a-minute summary instead of every tick.
  const summary =
    p === null ? "" : done ? "Opening now." : `Launching in ${p.days} days, ${p.hours} hours and ${p.minutes} minutes.`;

  return (
    <>
      <div aria-hidden className="mx-auto grid max-w-[640px] grid-cols-4 border-y border-champagne/25">
        {units.map(([label, value], i) => (
          <div key={label} className={`py-5 md:py-7 ${i > 0 ? "border-l border-champagne/25" : ""}`}>
            <p className="font-display text-[clamp(2.25rem,6vw,4rem)] leading-none text-linen tabular-nums">
              {value === undefined ? "--" : pad(value)}
            </p>
            <p className="mt-2 text-[10px] font-medium tracking-[0.2em] text-champagne uppercase md:mt-3 md:text-[11px] md:tracking-tagline">
              {label}
            </p>
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {summary}
      </p>
      {done && preview && (
        <p className="mt-6 text-sm text-sand">
          Preview copy: the countdown has ended.{" "}
          <Link href="/" className="rounded-sm text-champagne underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne">
            Go to the site
          </Link>
        </p>
      )}

      <AnimatePresence>
        {opening && (
          <motion.div
            aria-hidden
            className="fixed inset-0 z-50 bg-olive"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? DURATION.reduced : 0.6, ease: EASE_STD }}
            onAnimationComplete={() => window.location.reload()}
          />
        )}
      </AnimatePresence>
    </>
  );
}
