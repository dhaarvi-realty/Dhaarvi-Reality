"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { propertyBySlug } from "@/content/properties";
import { PROPERTY_TYPES } from "@/lib/format";
import { EnquiryForm } from "./EnquiryForm";

/**
 * /contact?property=<slug>: the enquiry form with that listing pre-filled.
 * Reads the URL, so it must render inside <Suspense> (Cache Components).
 * Unknown slugs are ignored.
 */
export function EnquiryFormFromUrl() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const p = propertyBySlug(params.get("property") ?? "");

  const property = p && {
    slug: p.slug,
    name: p.name,
    type: PROPERTY_TYPES.find((t) => t.type === p.type)?.value ?? "",
    area: p.area,
  };

  return (
    // No key: clearing the chip updates the URL without remounting, so anything
    // already typed stays put. The form reads `property` only on first render.
    <EnquiryForm
      property={property}
      onClearProperty={() => router.replace(pathname, { scroll: false })}
      placement="contact"
    />
  );
}
