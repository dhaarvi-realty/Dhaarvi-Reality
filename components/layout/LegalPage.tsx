import type { ReactNode } from "react";
import { FadeUp } from "@/components/motion";
import { PageHero } from "./PageHero";
import type { Crumb } from "./Breadcrumbs";

export type LegalSection = { heading: string; body: ReactNode[] };

/**
 * Plain linen page for /privacy, /terms and /credits: the small typographic
 * hero (breadcrumbs, eyebrow, title, "Last updated"), then the text. Pass
 * `sections` (legal copy) or your own `children` (credits).
 */
export function LegalPage({
  crumb,
  eyebrow,
  title,
  updated,
  sections,
  children,
}: {
  crumb: Crumb;
  eyebrow: string;
  title: [string, string];
  updated: string;
  sections?: LegalSection[];
  children?: ReactNode;
}) {
  return (
    <>
      <PageHero
        tone="linen"
        size="sm"
        crumbs={[crumb]}
        eyebrow={eyebrow}
        title={title}
        intro={<p className="text-[11px] font-medium tracking-tagline text-taupe uppercase">Last updated {updated}</p>}
      />
      <article aria-label={crumb.name} className="bg-linen pb-24 md:pb-36">
        <div className="container-site">
          <div className="max-w-[720px] space-y-12 border-t border-espresso/10 pt-12">
            {children ??
              sections?.map((s) => (
                <FadeUp key={s.heading} as="section">
                  <h2 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-tight text-olive">{s.heading}</h2>
                  <div className="mt-4 space-y-4 text-base leading-relaxed text-espresso md:text-[17px]">
                    {s.body.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </FadeUp>
              ))}
          </div>
        </div>
      </article>
    </>
  );
}
