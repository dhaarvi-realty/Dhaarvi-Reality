import type { Property } from "@/lib/types";
import { developerBySlug } from "@/content/developers";
import { settings } from "@/content/settings";
import { formatPrice, formatSqft } from "@/lib/format";
import { telHref, whatsappHref } from "@/lib/whatsapp";
import { buttonClass, ButtonLink } from "@/components/ui/Button";
import { PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";

export const enquireHref = (p: Property) => `/contact?property=${encodeURIComponent(p.slug)}`;
export const propertyWhatsApp = (p: Property) => whatsappHref(`Hello Dhaarvi Realty, I'd like to know more about ${p.name}.`);

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3">
      <dt className="text-[10px] font-medium tracking-[0.2em] text-taupe uppercase">{label}</dt>
      <dd className="min-w-0 text-right text-sm break-words text-espresso">{value}</dd>
    </div>
  );
}

/** Key facts + enquiry actions. Sticky beside the content on desktop, in flow on mobile. */
export function InfoCard({ property: p }: { property: Property }) {
  const developer = developerBySlug(p.developer);
  const tel = telHref();
  return (
    <aside aria-label="Key facts and enquiry" data-track-area="property-info" data-property={p.name} className="rounded-sm bg-white p-7 shadow-raised md:p-9">
      <div className="flex flex-wrap items-center gap-2">
        {p.status && (
          <span className="rounded-sm bg-sage-tint px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">{p.status}</span>
        )}
        <span className="rounded-sm bg-linen px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-olive uppercase">{p.type}</span>
      </div>
      <p className="mt-5 text-[10px] font-medium tracking-[0.2em] text-taupe uppercase">Price</p>
      <p className="mt-1 font-display text-4xl leading-tight text-olive">{formatPrice(p.priceMin, p.priceMax)}</p>

      <dl className="mt-6 divide-y divide-espresso/10 border-y border-espresso/10">
        <Row label="Configuration" value={p.configuration} />
        {p.areaSqft && <Row label="Size" value={formatSqft(p.areaSqft)!} />}
        {p.possession && <Row label="Possession" value={p.possession} />}
        {developer && <Row label="Developer" value={developer.name} />}
        {p.rera.map((r) => (
          <Row key={r.number} label={r.label ? `RERA · ${r.label}` : "TS RERA"} value={r.number} />
        ))}
      </dl>

      <div className="mt-7 grid gap-3">
        <ButtonLink href={enquireHref(p)} arrow className="w-full">
          Enquire about this home
        </ButtonLink>
        <a href={propertyWhatsApp(p)} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "w-full")}>
          <WhatsAppIcon className="h-4 w-4" />
          WhatsApp
        </a>
        {tel ? (
          <a href={tel} className={buttonClass("outline", "w-full")}>
            <PhoneIcon />
            Call {settings.phone}
          </a>
        ) : (
          <p className="flex items-center justify-center gap-3 py-3 text-sm text-taupe">
            <PhoneIcon />
            {settings.phone}
          </p>
        )}
      </div>
    </aside>
  );
}
