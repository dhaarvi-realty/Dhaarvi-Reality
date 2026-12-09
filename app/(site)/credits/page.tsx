import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { areaCredits, atmosphereCredits, logoCredits, projectCredits, type Credit } from "@/content/credits";
import { developers } from "@/content/developers";

export const metadata: Metadata = {
  title: "Image credits",
  description: "Where the images on dhaarvirealty.in come from: developers' own renders, licensed area photographs and atmosphere photos.",
  alternates: { canonical: "/credits" },
};

const link = "text-clay underline decoration-clay/40 underline-offset-4 transition-colors hover:decoration-clay focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay";

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
      {children}
    </a>
  );
}

/** One source page per developer, in partner order. */
function developerSources(list: Credit[]) {
  const byOwner = new Map<string, Set<string>>();
  for (const c of list) byOwner.set(c.owner, (byOwner.get(c.owner) ?? new Set()).add(c.sourcePage));
  return [...byOwner].map(([owner, pages]) => ({ owner, pages: [...pages] }));
}

/** Commons file title from its page URL, e.g. "RGIA 26112021 2". */
function commonsTitle(page: string) {
  return decodeURIComponent(page.split("File:")[1] ?? page).replace(/_/g, " ").replace(/\.[a-z]+$/i, "");
}

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <FadeUp as="section">
      <h2 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-tight text-olive">{heading}</h2>
      <div className="mt-4 space-y-4 text-base leading-relaxed text-espresso md:text-[17px]">{children}</div>
    </FadeUp>
  );
}

export default function CreditsPage() {
  const sources = developerSources(projectCredits);
  const logoOwners = developers.filter((d) => d.logo).map((d) => d.name);
  return (
    <article className="bg-linen py-24 md:py-36">
      <div className="container-site">
        <div className="max-w-[720px]">
          <FadeUp instant>
            <Eyebrow>About this site</Eyebrow>
          </FadeUp>
          <LineReveal
            instant
            as="h1"
            className="mt-6 font-display text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.05] font-normal text-olive"
            lines={["Image", <em key="accent" className="text-clay italic">credits.</em>]}
          />

          <div className="mt-14 space-y-12 border-t border-espresso/10 pt-12">
            <Section heading="Project images">
              <p>
                Project images are published by each developer on its own website or in its brochure. Most are
                renders, labelled &ldquo;Artist&rsquo;s impression&rdquo;. Images a developer marks as AI-generated or
                for representational purposes are labelled &ldquo;Representational image&rdquo;. Either way the finished
                project may differ. All rights remain with the developer.
              </p>
              <ul className="space-y-2">
                {sources.map((s) => (
                  <li key={s.owner}>
                    {s.owner}:{" "}
                    {s.pages.map((p, i) => (
                      <span key={p}>
                        {i > 0 && ", "}
                        <Ext href={p}>{new URL(p).hostname.replace(/^www\./, "")}</Ext>
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            </Section>

            <Section heading="Area photographs">
              <p>From Wikimedia Commons, used under the licences shown. Resized and converted to WebP.</p>
              <ul className="space-y-2">
                {areaCredits.map((c) => (
                  <li key={c.file}>
                    &ldquo;<Ext href={c.sourcePage}>{commonsTitle(c.sourcePage)}</Ext>&rdquo; by {c.owner},{" "}
                    {c.licenceUrl ? <Ext href={c.licenceUrl}>{c.basis}</Ext> : c.basis}
                  </li>
                ))}
              </ul>
            </Section>

            <Section heading="Atmosphere photographs">
              <p>
                General mood photos (not Dhaarvi projects) from Unsplash, under the{" "}
                <Ext href="https://unsplash.com/license">Unsplash Licence</Ext>:
              </p>
              <ul className="space-y-2">
                {atmosphereCredits.map((c) => (
                  <li key={c.file}>
                    {c.usedFor}: <Ext href={c.sourcePage}>{c.owner}</Ext>
                  </li>
                ))}
              </ul>
            </Section>

            {logoCredits.length > 0 && (
              <Section heading="Partner logos">
                <p>
                  The logos of {logoOwners.join(", ")} are trademarks of their owners, shown as published on their official
                  websites to identify the developers we represent.
                </p>
              </Section>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
