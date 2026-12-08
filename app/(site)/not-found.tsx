import type { Metadata } from "next";
import { NotFoundContent } from "@/components/layout/NotFoundContent";

export const metadata: Metadata = {
  title: "Page not found",
};

/** notFound() inside the site (e.g. unknown property slugs); the (site) layout supplies the chrome. */
export default function NotFound() {
  return <NotFoundContent />;
}
