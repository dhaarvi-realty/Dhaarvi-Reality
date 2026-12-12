"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useEffect } from "react";
import { GA_ID, track } from "@/lib/analytics";

/**
 * GA4 plus one delegated click listener: every wa.me link sends
 * `whatsapp_click`, every tel: link sends `call_click` and every
 * [data-track="instagram"] link sends `instagram_click`, so new links are
 * tracked without extra wiring. Parameters come from the markup:
 * `placement` from the nearest [data-track-area], `property_name` from the
 * nearest [data-property]. Renders nothing until NEXT_PUBLIC_GA_ID is set.
 */
export function Analytics() {
  useEffect(() => {
    if (!GA_ID) return;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const href = link.getAttribute("href") ?? "";
      if (link.dataset.track === "instagram") {
        track("instagram_click", { placement: link.closest<HTMLElement>("[data-track-area]")?.dataset.trackArea ?? "page" });
        return;
      }
      const event = href.startsWith("https://wa.me/") ? "whatsapp_click" : href.startsWith("tel:") ? "call_click" : null;
      if (!event) return;
      track(event, {
        placement: link.closest<HTMLElement>("[data-track-area]")?.dataset.trackArea ?? "page",
        property_name: link.closest<HTMLElement>("[data-property]")?.dataset.property,
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null;
}
