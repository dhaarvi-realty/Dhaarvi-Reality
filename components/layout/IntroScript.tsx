"use client";

import { useSyncExternalStore } from "react";

/**
 * Runs before first paint, in the server HTML only. On the first visit of a
 * session that lands on Home ("/"), it marks <html data-intro>, which shows
 * the CSS intro overlay (components/home/IntroLoader.tsx, globals.css).
 * Never with reduced motion, never for crawlers or automation.
 *
 * Failsafe: if the page has no intro overlay (any page but Home, e.g. a 404
 * at "/"), or the intro hasn't finished within 3s, data-intro is removed, so
 * the page can never stay hidden behind it.
 *
 * It lives in app/(site)/layout.tsx, never the root layout: /launching (the
 * launch gate serves it at "/" on dhaarvirealty.in) must never run it.
 */
const decide = `try{var d=document.documentElement,k="dhaarvi-intro",n=navigator;if(location.pathname==="/"&&!sessionStorage.getItem(k)&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!n.webdriver&&!/bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(n.userAgent)){d.setAttribute("data-intro","");sessionStorage.setItem(k,"1");var off=function(){d.removeAttribute("data-intro")};document.addEventListener("DOMContentLoaded",function(){if(!document.querySelector(".intro-loader"))off()});setTimeout(off,3000)}}catch(e){document.documentElement.removeAttribute("data-intro")}`;

const noop = () => () => {};

export function IntroScript() {
  // true only while hydrating the server HTML (the server snapshot). When the
  // layout mounts later in the browser (navigating in from a 404 page), it
  // renders nothing: React never renders a <script> on the client, and the
  // intro only exists for first paint anyway.
  const fromServer = useSyncExternalStore(noop, () => false, () => true);
  return fromServer ? <script dangerouslySetInnerHTML={{ __html: decide }} suppressHydrationWarning /> : null;
}
