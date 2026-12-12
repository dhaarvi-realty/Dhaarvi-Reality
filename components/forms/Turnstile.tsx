"use client";

import Script from "next/script";
import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react";

type RenderOptions = {
  sitekey: string;
  theme?: "auto" | "light" | "dark";
  appearance?: "always" | "execute" | "interaction-only";
  size?: "normal" | "flexible" | "compact";
  "refresh-expired"?: "auto" | "manual" | "never";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  /** Return true when handled (Cloudflare then doesn't log it as uncaught). */
  "error-callback"?: (code?: string) => boolean | void;
  "timeout-callback"?: () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: RenderOptions) => string;
      reset: (id: string) => void;
      remove: (id: string) => void;
    };
  }
}

export type TurnstileHandle = { reset: () => void };

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

/**
 * Cloudflare's "flexible" widget is 65px tall and needs >= 300px of width;
 * narrower forms (phones around 360px wide) get "compact" (150 x 140). The
 * height is reserved per width with a container query, so nothing moves when
 * the widget appears.
 */
const FLEXIBLE_MIN_WIDTH = 300;
/** Automatic resets after a problem; beyond this the widget keeps Cloudflare's own retry link (no endless reload loop). */
const MAX_AUTO_RESETS = 3;
const WIDGET_HEIGHT = "min-h-[65px] @max-[299px]:min-h-[140px]";

/**
 * Cloudflare Turnstile, explicitly rendered and always visible (appearance
 * "always", size "flexible", compact below 300px, light theme), above Send. Most
 * visitors see it tick itself; when Cloudflare wants a click, the "Verify you
 * are human" checkbox is right there. Never put this in a zero-height or
 * overflow-hidden box: a managed challenge would then be invisible and no
 * token would ever arrive.
 *
 * `onProblem` fires on error, expiry and timeout, after the widget has been
 * reset for a fresh attempt (at most MAX_AUTO_RESETS times in a row). Inside a <form> Cloudflare adds the hidden
 * `cf-turnstile-response` field itself. Renders nothing without a site key
 * (the server then refuses: fails closed).
 */
export function Turnstile({
  ref,
  onToken,
  onProblem,
  className = "",
}: {
  ref?: Ref<TurnstileHandle>;
  onToken: (token: string) => void;
  onProblem: (kind: "error" | "expired" | "timeout", code?: string) => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const autoResets = useRef(0);
  // Latest callbacks without re-rendering the widget.
  const handlers = useRef({ onToken, onProblem });
  useEffect(() => {
    handlers.current = { onToken, onProblem };
  });

  const reset = useCallback(() => {
    if (widget.current && window.turnstile) window.turnstile.reset(widget.current);
  }, []);

  const render = useCallback(() => {
    if (!TURNSTILE_SITE_KEY || !box.current || !window.turnstile || widget.current) return;
    const problem = (kind: "error" | "expired" | "timeout", code?: string) => {
      if (autoResets.current < MAX_AUTO_RESETS) {
        autoResets.current++;
        reset();
      }
      handlers.current.onProblem(kind, code);
    };
    widget.current = window.turnstile.render(box.current, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "light",
      appearance: "always",
      size: box.current.clientWidth >= FLEXIBLE_MIN_WIDTH ? "flexible" : "compact",
      "refresh-expired": "auto",
      callback: (t) => {
        autoResets.current = 0;
        handlers.current.onToken(t);
      },
      "error-callback": (code) => {
        problem("error", code);
        // Handled: stops Cloudflare logging it as uncaught.
        return true;
      },
      "expired-callback": () => problem("expired"),
      "timeout-callback": () => problem("timeout"),
    });
  }, [reset]);

  useImperativeHandle(ref, () => ({ reset }), [reset]);

  // The script may already be loaded (client navigation back to the page).
  useEffect(() => {
    render();
    return () => {
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [render]);

  if (!TURNSTILE_SITE_KEY) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="lazyOnload" onReady={render} />
      {/* Space reserved (no fixed height, no clipping): the checkbox must always be able to show. */}
      <div className={`@container ${className}`}>
        {/* Font size 0: no text-line gap under Cloudflare's inline iframe, so the box is exactly the widget's height. */}
        <div ref={box} data-turnstile className={`${WIDGET_HEIGHT} w-full text-[0px] leading-none`} />
      </div>
    </>
  );
}
