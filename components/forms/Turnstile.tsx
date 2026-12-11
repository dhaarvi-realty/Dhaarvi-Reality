"use client";

import Script from "next/script";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

type RenderOptions = {
  sitekey: string;
  theme?: "auto" | "light" | "dark";
  appearance?: "always" | "execute" | "interaction-only";
  size?: "normal" | "flexible" | "compact";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: () => void;
  /** The widget is about to ask the visitor to interact (it becomes visible). */
  "before-interactive-callback"?: () => void;
  /** The interaction is over. */
  "after-interactive-callback"?: () => void;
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
 * Cloudflare Turnstile, explicitly rendered. With appearance "interaction-only"
 * (and a Managed widget in the Cloudflare dashboard) most visitors never see it;
 * when a challenge is needed it appears here in the light theme. Until then
 * the slot has zero height (it sits above the Send button).
 * Inside a <form> it adds the hidden `cf-turnstile-response` field itself.
 * Renders nothing when no site key is configured (the server then refuses).
 */
export function Turnstile({
  ref,
  onToken,
  onExpire,
  onError,
  className,
}: {
  ref?: Ref<TurnstileHandle>;
  onToken: (token: string) => void;
  onExpire: () => void;
  onError: () => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  // Cloudflare's container keeps ~32px even while invisible: collapse it
  // until the widget actually asks the visitor to interact.
  const [interactive, setInteractive] = useState(false);
  // Latest callbacks without re-rendering the widget.
  const handlers = useRef({ onToken, onExpire, onError });
  useEffect(() => {
    handlers.current = { onToken, onExpire, onError };
  });

  const render = useCallback(() => {
    if (!TURNSTILE_SITE_KEY || !box.current || !window.turnstile || widget.current) return;
    widget.current = window.turnstile.render(box.current, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "light",
      appearance: "interaction-only",
      size: "flexible",
      callback: (t) => handlers.current.onToken(t),
      "expired-callback": () => handlers.current.onExpire(),
      "error-callback": () => handlers.current.onError(),
      "before-interactive-callback": () => setInteractive(true),
      "after-interactive-callback": () => setInteractive(false),
    });
  }, []);

  useImperativeHandle(ref, () => ({
    reset() {
      if (widget.current && window.turnstile) window.turnstile.reset(widget.current);
    },
  }));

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
      {/* Zero height unless Cloudflare needs the visitor to interact. */}
      <div ref={box} className={interactive ? className : "h-0 overflow-hidden"} />
    </>
  );
}
