import type { Metadata } from "next";
import { NOT_FOUND } from "@/lib/seo";
import { NotFoundContent } from "@/components/layout/NotFoundContent";
import { SiteShell } from "@/components/layout/SiteShell";

export const metadata: Metadata = { title: NOT_FOUND.title, description: NOT_FOUND.description };

/**
 * Unmatched URLs. This renders inside the root layout only (outside the
 * (site) group), so it brings the header and footer itself.
 */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundContent />
    </SiteShell>
  );
}
