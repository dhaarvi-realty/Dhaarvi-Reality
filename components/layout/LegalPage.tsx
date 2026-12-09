import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";

export type LegalSection = { heading: string; body: string[] };

/** Plain linen page for /privacy and /terms. Copy comes from the client's legal text. */
export function LegalPage({
  eyebrow,
  title,
  updated,
  sections,
}: {
  eyebrow: string;
  title: [string, string];
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <article className="bg-linen py-24 md:py-36">
      <div className="container-site">
        <div className="max-w-[720px]">
          <FadeUp instant>
            <Eyebrow>{eyebrow}</Eyebrow>
          </FadeUp>
          <LineReveal
            instant
            as="h1"
            className="mt-6 font-display text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.05] font-normal text-olive"
            lines={[title[0], <em key="accent" className="text-clay italic">{title[1]}</em>]}
          />
          <FadeUp instant delay={0.2}>
            <p className="mt-6 text-[11px] font-medium tracking-tagline text-taupe uppercase">Last updated {updated}</p>
          </FadeUp>

          <div className="mt-14 space-y-12 border-t border-espresso/10 pt-12">
            {sections.map((s) => (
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
      </div>
    </article>
  );
}
