import Link from "next/link";
import { Fragment } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbList } from "@/lib/schema";

export type Crumb = { name: string; href: string };

/**
 * Inner-page trail (Home first, current page last) plus its BreadcrumbList
 * JSON-LD. `tone="olive"` for olive heroes: sand links, linen current page.
 */
export function Breadcrumbs({ items, tone = "linen", className = "" }: { items: Crumb[]; tone?: "linen" | "olive"; className?: string }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  const olive = tone === "olive";
  const link = `rounded-sm transition-colors duration-500 ease-std focus-visible:outline-none focus-visible:ring-2 ${
    olive ? "text-sand hover:text-champagne focus-visible:ring-champagne" : "text-taupe hover:text-clay focus-visible:ring-clay"
  }`;
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <JsonLd data={breadcrumbList(all)} />
      <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium tracking-tagline uppercase">
        {all.map((c, i) =>
          i < all.length - 1 ? (
            <Fragment key={c.href}>
              <li>
                <Link href={c.href} className={link}>
                  {c.name}
                </Link>
              </li>
              <li aria-hidden className={olive ? "text-sand/60" : "text-taupe/60"}>
                /
              </li>
            </Fragment>
          ) : (
            <li key={c.href} aria-current="page" className={`min-w-0 truncate ${olive ? "text-linen" : "text-espresso"}`}>
              {c.name}
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
