"use client";

import { useEffect, useState } from "react";
import { publicPath } from "@/lib/site";
import { usePathname } from "next/navigation";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";

/** Property detail pages have their own Enquire + WhatsApp bar instead. */
const isPropertyDetail = (pathname: string) => /^\/properties\/[^/]+\/?$/.test(pathname);

/**
 * True while an enquiry form (`form[data-enquiry-form]`, the name/phone form)
 * is on screen, so the button never sits over its fields. Search forms don't
 * count. Watches forms that mount later too (Suspense, client widgets).
 */
function useEnquiryFormInView(pathname: string) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setInView(visible.size > 0);
    });
    const watched = new Set<Element>();
    const scan = () => {
      for (const f of document.querySelectorAll("main form[data-enquiry-form]")) {
        if (!watched.has(f)) {
          watched.add(f);
          io.observe(f);
        }
      }
      for (const f of watched) {
        if (!f.isConnected) {
          watched.delete(f);
          visible.delete(f);
          io.unobserve(f);
        }
      }
      setInView(visible.size > 0);
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
  return inView;
}

/**
 * Floating WhatsApp button, bottom-right. Not on property pages (they have
 * the bottom bar) or /contact (WhatsApp is in the page itself), and it fades
 * out while an enquiry form is in view so it never covers a field. Olive circle
 * (clear against linen and olive alike) with the official green glyph.
 */
export function WhatsAppButton() {
  const routePath = usePathname();
  const pathname = publicPath(routePath);
  const enquiryInView = useEnquiryFormInView(pathname);
  if (isPropertyDetail(pathname) || pathname === "/contact") return null;
  const hidden = enquiryInView;
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      data-track-area="floating-button"
      data-hidden={hidden ? "" : undefined}
      className={`group fixed right-6 bottom-6 z-30 grid h-14 w-14 place-items-center rounded-full bg-olive ring-1 ring-champagne/40 transition-[background-color,opacity,transform] duration-500 ease-std hover:bg-olive-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-linen motion-reduce:transition-opacity motion-reduce:duration-200 ${
        hidden ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100"
      }`}
    >
      <WhatsAppIcon className="h-6 w-6" />
      <span
        aria-hidden
        className="pointer-events-none absolute right-full mr-3 translate-x-2 rounded-sm bg-olive px-4 py-2 text-[11px] font-medium whitespace-nowrap text-champagne uppercase tracking-[0.18em] opacity-0 transition-[opacity,transform] duration-700 ease-luxe group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:translate-x-0 motion-reduce:duration-200"
      >
        Chat on WhatsApp
      </span>
    </a>
  );
}
