"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { propertyBySlug } from "@/content/properties";
import { PROPERTY_TYPES } from "@/lib/format";
import { interestFromParam } from "@/lib/category";
import type { EnquiryProperty } from "./EnquiryForm";

/**
 * Reads /contact?property=<slug> and reports the listing to the enquiry form,
 * and ?interest=<apartment|villa|plot|commercial> to pre-select "Interested in"
 * (the Home "Beyond homes" cards link to /contact?interest=plot).
 * Renders nothing. It sits in its own <Suspense> inside the form (Cache
 * Components needs one around useSearchParams), so the form itself is never
 * swapped out and anything typed before hydration stays put.
 * Unknown slugs are ignored.
 */
export function PropertyFromUrl({
  onChange,
  onInterest,
}: {
  onChange: (property: EnquiryProperty | undefined) => void;
  onInterest: (interest: string) => void;
}) {
  const params = useSearchParams();
  const slug = params.get("property") ?? "";
  const interest = interestFromParam(params.get("interest"));

  useEffect(() => {
    const p = propertyBySlug(slug);
    onChange(
      p && {
        slug: p.slug,
        name: p.name,
        type: PROPERTY_TYPES.find((t) => t.type === p.type)?.value ?? "",
        area: p.area,
      },
    );
  }, [slug, onChange]);

  // After the property: an explicit ?interest= wins over the listing's type.
  useEffect(() => {
    if (interest) onInterest(interest);
  }, [interest, onInterest]);

  return null;
}
