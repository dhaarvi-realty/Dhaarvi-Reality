"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { propertyBySlug } from "@/content/properties";
import { PROPERTY_TYPES } from "@/lib/format";
import type { EnquiryProperty } from "./EnquiryForm";

/**
 * Reads /contact?property=<slug> and reports the listing to the enquiry form.
 * Renders nothing. It sits in its own <Suspense> inside the form (Cache
 * Components needs one around useSearchParams), so the form itself is never
 * swapped out and anything typed before hydration stays put.
 * Unknown slugs are ignored.
 */
export function PropertyFromUrl({ onChange }: { onChange: (property: EnquiryProperty | undefined) => void }) {
  const slug = useSearchParams().get("property") ?? "";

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

  return null;
}
