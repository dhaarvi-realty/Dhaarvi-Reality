import { areas } from "@/content/areas";
import { settings } from "@/content/settings";
import { pageQuote } from "@/content/testimonials";
import { PullQuote } from "@/components/ui/PullQuote";

const STEPS = [
  { title: "Our team contacts you", text: "On WhatsApp or by phone, as you prefer." },
  { title: "Shortlist and site visits", text: "Projects that fit your brief, and visits you choose." },
  { title: "Guidance through to booking", text: "Pricing, paperwork and the developer, with you at each step." },
] as const;

const small = "text-[11px] font-medium tracking-tagline text-tagline-light uppercase";

/**
 * The reassurance panel beside the /contact form: what happens next, the
 * areas we cover (from content/areas.ts) and office hours once they are set
 * in content/settings.ts. Desktop: a sticky column; tablet: the steps in
 * three columns under the form; phone: a condensed list under the form.
 */
export function NextSteps() {
  const quote = pageQuote("contact");
  return (
    <aside aria-labelledby="next-steps" className="rounded-sm bg-sand p-6 md:p-8 lg:p-10">
      <h2 id="next-steps" className="font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-tight font-normal text-olive">
        What happens next
      </h2>
      <ol className="mt-5 grid grid-cols-1 gap-4 md:mt-6 md:grid-cols-3 md:gap-6 lg:grid-cols-1">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span aria-hidden className="font-display text-xl leading-none text-clay md:text-2xl">
              {i + 1}
            </span>
            <span>
              <span className="block text-base leading-snug font-medium text-espresso">{s.title}</span>
              <span className="mt-1 hidden text-sm leading-relaxed text-taupe md:block">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
      {quote && <PullQuote t={quote} size="sm" className="mt-6 md:mt-8" />}
      <div className="mt-6 border-t border-espresso/10 pt-5 md:mt-8 md:pt-6">
        <p className={small}>Areas we cover</p>
        <p className="mt-2 text-sm leading-relaxed text-espresso">{areas.map((a) => a.name).join(" · ")}</p>
      </div>
      {settings.hours && (
        <div className="mt-5">
          <p className={small}>Office hours</p>
          <p className="mt-2 text-sm leading-relaxed text-espresso">{settings.hours}</p>
        </div>
      )}
    </aside>
  );
}
