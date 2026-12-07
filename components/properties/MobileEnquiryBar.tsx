import type { Property } from "@/lib/types";
import { buttonClass, ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { enquireHref, propertyWhatsApp } from "./InfoCard";

/**
 * Below lg: Enquire + WhatsApp pinned to the bottom of property pages.
 * The floating WhatsApp button is hidden on these pages, and globals.css pads
 * the body (body:has([data-mobile-bar])) so the footer isn't covered.
 */
export function MobileEnquiryBar({ property }: { property: Property }) {
  return (
    <div
      data-mobile-bar
      data-track-area="property-mobile-bar"
      data-property={property.name}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-olive/10 bg-linen/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto grid max-w-[640px] grid-cols-2 gap-3">
        <ButtonLink href={enquireHref(property)} className="w-full px-4">
          Enquire
        </ButtonLink>
        <a
          href={propertyWhatsApp(property)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("outline", "w-full px-4")}
        >
          <WhatsAppIcon className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
