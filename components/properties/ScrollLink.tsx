"use client";

import type { AnchorHTMLAttributes } from "react";
import { smoothScrollTo } from "@/components/motion";

/**
 * In-page link (href="#id") that scrolls with the site's smooth scroll and
 * keeps the target clear of the fixed header; plain anchor without JS.
 */
export function ScrollLink({ href, offset = 96, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: `#${string}`; offset?: number }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        const el = document.getElementById(href.slice(1));
        if (!el || e.defaultPrevented) return;
        e.preventDefault();
        smoothScrollTo(el, offset);
        history.replaceState(null, "", href);
      }}
      {...rest}
    />
  );
}
