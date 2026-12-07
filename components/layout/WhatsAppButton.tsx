"use client";

import { usePathname } from "next/navigation";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";

/** Property detail pages have their own Enquire + WhatsApp bar instead. */
const isPropertyDetail = (pathname: string) => /^\/properties\/[^/]+\/?$/.test(pathname);

/** Floating WhatsApp button, bottom-right on every page except property detail. */
export function WhatsAppButton() {
  const pathname = usePathname();
  if (isPropertyDetail(pathname)) return null;
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      data-track-area="floating-button"
      className="group fixed right-6 bottom-6 z-30 grid h-14 w-14 place-items-center rounded-full bg-olive text-champagne ring-1 ring-champagne/40 transition-colors duration-500 ease-std hover:bg-olive-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-linen"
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
