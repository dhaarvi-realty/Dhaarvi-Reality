import type { ReactNode } from "react";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";

/**
 * The band every inner page ends with: where to go next. Sand, two-line
 * heading, one line of text, actions on the right (below on phones).
 */
export function NextStep({
  eyebrow = "Next step",
  title,
  text,
  actions,
  label,
  tone = "sand",
}: {
  eyebrow?: string;
  title: [string, string];
  text?: string;
  actions: ReactNode;
  /** Section name for assistive tech. */
  label: string;
  /** linen after a sand section (property pages: after "Similar homes"). */
  tone?: "sand" | "linen";
}) {
  return (
    <section aria-label={label} className={`py-24 md:py-32 ${tone === "sand" ? "bg-sand" : "bg-linen"}`}>
      <div className="container-site flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <FadeUp>
            <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
          </FadeUp>
          <LineReveal
            className="mt-6 font-display text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.05] font-normal text-olive"
            lines={[title[0], <em key="accent" className="text-clay italic">{title[1]}</em>]}
          />
          {text && (
            <FadeUp delay={0.2}>
              <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-espresso md:text-[17px]">{text}</p>
            </FadeUp>
          )}
        </div>
        <FadeUp delay={0.2} className="flex flex-wrap gap-4">
          {actions}
        </FadeUp>
      </div>
    </section>
  );
}
