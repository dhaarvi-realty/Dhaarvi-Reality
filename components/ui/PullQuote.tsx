import type { Testimonial } from "@/lib/types";

/**
 * One customer quote inside a page (About founder story, Contact panel):
 * exactly as approved, with the name only. `size="sm"` for the Contact panel.
 */
export function PullQuote({ t, size = "md", className = "" }: { t: Testimonial; size?: "md" | "sm"; className?: string }) {
  return (
    <figure className={`border-l-2 border-clay/60 pl-5 md:pl-6 ${className}`}>
      <blockquote
        className={`font-display leading-snug text-olive italic ${size === "md" ? "text-[clamp(1.375rem,2.2vw,1.75rem)]" : "text-xl md:text-[1.375rem]"}`}
      >
        <span aria-hidden>&ldquo;</span>
        {t.quote}
        <span aria-hidden>&rdquo;</span>
      </blockquote>
      <figcaption className="mt-3 text-[11px] font-medium tracking-tagline text-taupe uppercase">{t.name}</figcaption>
    </figure>
  );
}
