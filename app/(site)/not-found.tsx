import type { Metadata } from "next";
import { NOT_FOUND } from "@/lib/seo";
import { NotFoundContent } from "@/components/layout/NotFoundContent";

export const metadata: Metadata = { title: NOT_FOUND.title, description: NOT_FOUND.description };

/** notFound() inside the site (e.g. unknown property slugs); the (site) layout supplies the chrome. */
export default function NotFound() {
  return <NotFoundContent />;
}
