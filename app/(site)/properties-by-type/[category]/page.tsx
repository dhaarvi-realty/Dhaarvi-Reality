import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PAGES, canonicalUrl, pageMetadata } from "@/lib/seo";
import { CATEGORY_PAGES, liveCategoryPages, type PageCategory } from "@/lib/category";
import { PropertiesView } from "@/components/properties/PropertiesView";

/**
 * Internal twin of /properties for /properties?type=<category with a page>.
 * proxy.ts rewrites those addresses here (the address bar keeps
 * /properties?type=…, and the Type filter stays in-page). Same page, but
 * prerendered with the category page as canonical, so the metadata stays
 * in the head instead of waiting on searchParams. A direct visit to
 * /properties-by-type/… is a 404 (proxy.ts), so this is never a page of its own.
 */

export function generateStaticParams() {
  return liveCategoryPages().map((category) => ({ category }));
}

type Props = { params: Promise<{ category: string }> };

const pageOf = (c: string) => (liveCategoryPages() as string[]).includes(c) ? CATEGORY_PAGES[c as PageCategory] : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageOf((await params).category);
  const base = pageMetadata(PAGES.properties);
  return page ? { ...base, alternates: { canonical: canonicalUrl(page.path) } } : base;
}

export default async function PropertiesByTypePage({ params }: Props) {
  if (!pageOf((await params).category)) notFound();
  return <PropertiesView />;
}
