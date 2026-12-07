"use client";

import { useId, useState, type FormEvent } from "react";
import { areas } from "@/content/areas";
import { PROPERTY_TYPES } from "@/lib/format";
import { whatsappHref } from "@/lib/whatsapp";
import { Select } from "@/components/ui/Select";
import { buttonClass } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/icons";

type Field = "name" | "phone" | "email";
type Errors = Partial<Record<Field, string>>;

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const name = String(data.get("name") ?? "").trim();
  const phone = String(data.get("phone") ?? "").replace(/[\s-]/g, "");
  const email = String(data.get("email") ?? "").trim();
  if (name.length < 2) errors.name = "Please tell us your name.";
  if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = "Enter a 10-digit Indian mobile number.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "That email doesn't look right.";
  return errors;
}

function ErrorText({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-2 text-sm text-clay">
      <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="8" cy="8" r="6.5" />
        <path d="M8 4.5v4.2M8 11v.5" />
      </svg>
      {children}
    </p>
  );
}

const label = "block text-[11px] font-medium tracking-tagline text-tagline-light uppercase";
const input = (invalid: boolean) =>
  `mt-1.5 w-full border-b bg-transparent py-3 text-base text-espresso placeholder:text-taupe/70 transition-colors duration-500 focus:border-clay focus:outline-none ${
    invalid ? "border-clay" : "border-espresso/20 hover:border-espresso/40"
  }`;

/** The listing an enquiry is about, from /contact?property=<slug>. */
export type EnquiryProperty = { slug: string; name: string; type: string; area: string };

/**
 * Section 12 form. Validates in the browser and shows the success state.
 * With `property`, shows an "Enquiring about" chip, pre-selects type and area,
 * and carries the slug in a hidden `property` field.
 * PHASE 4: replace the onSubmit stub with the server action (zod, honeypot,
 * Turnstile, Resend). Nothing is sent anywhere yet.
 */
export function EnquiryForm({ property, onClearProperty }: { property?: EnquiryProperty; onClearProperty?: () => void }) {
  const id = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<{ name: string } | null>(null);
  const [about, setAbout] = useState(property);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found = validate(data);
    setErrors(found);
    const firstBad = (["name", "phone", "email"] as Field[]).find((f) => found[f]);
    if (firstBad) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    setSent({ name: String(data.get("name")).trim().split(" ")[0] });
  }

  if (sent) {
    return (
      <div role="status" className="flex h-full flex-col justify-center py-10">
        <p className="text-[11px] font-medium tracking-tagline text-tagline-light uppercase">Enquiry received</p>
        <p className="mt-5 font-display text-4xl leading-tight text-olive md:text-5xl">
          Thank you, {sent.name}.<br />
          <em className="text-clay italic">We&apos;ll be in touch.</em>
        </p>
        <p className="mt-6 max-w-[44ch] text-base leading-relaxed text-taupe">
          Prefer to talk now? Message us on WhatsApp and we&apos;ll pick up from there.
        </p>
        <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "mt-8 self-start")}>
          <WhatsAppIcon className="h-4 w-4" />
          Chat on WhatsApp
        </a>
      </div>
    );
  }

  const err = (f: Field) => `${id}-${f}-error`;

  return (
    <form noValidate onSubmit={onSubmit} aria-label="Enquiry" className="grid gap-x-8 gap-y-8 md:grid-cols-2">
      {about && (
        <div className="md:col-span-2">
          <input type="hidden" name="property" value={about.slug} />
          <p className="inline-flex max-w-full items-center gap-3 rounded-sm bg-sage-tint py-2 pr-2 pl-4 text-sm text-olive">
            <span className="shrink-0 text-[10px] font-medium tracking-[0.2em] uppercase">Enquiring about</span>
            <span className="truncate font-medium">{about.name}</span>
            <button
              type="button"
              onClick={() => {
                setAbout(undefined);
                onClearProperty?.();
              }}
              aria-label={`Remove ${about.name} from this enquiry`}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-sm transition-colors duration-500 hover:bg-olive hover:text-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
            >
              <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="m3 3 6 6M9 3 3 9" />
              </svg>
            </button>
          </p>
        </div>
      )}

      <div>
        <label htmlFor={`${id}-name`} className={label}>
          Name
        </label>
        <input
          id={`${id}-name`}
          name="name"
          autoComplete="name"
          required
          aria-invalid={!!errors.name || undefined}
          aria-describedby={errors.name ? err("name") : undefined}
          className={input(!!errors.name)}
        />
        <ErrorText id={err("name")}>{errors.name}</ErrorText>
      </div>

      <div>
        <label htmlFor={`${id}-phone`} className={label}>
          Phone
        </label>
        <div className={`flex items-center gap-3 ${input(!!errors.phone)} focus-within:border-clay`}>
          <span className="text-taupe">+91</span>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            required
            aria-invalid={!!errors.phone || undefined}
            aria-describedby={errors.phone ? err("phone") : undefined}
            className="w-full bg-transparent text-base focus:outline-none"
          />
        </div>
        <ErrorText id={err("phone")}>{errors.phone}</ErrorText>
      </div>

      <div className="md:col-span-2">
        <label htmlFor={`${id}-email`} className={label}>
          Email <span className="tracking-normal normal-case text-taupe">(optional)</span>
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email || undefined}
          aria-describedby={errors.email ? err("email") : undefined}
          className={input(!!errors.email)}
        />
        <ErrorText id={err("email")}>{errors.email}</ErrorText>
      </div>

      <Select
        name="interest"
        label="Interested in"
        variant="field"
        anyLabel="Not sure yet"
        defaultValue={property?.type}
        options={PROPERTY_TYPES.map(({ value, label }) => ({ value, label }))}
      />
      <Select
        name="area"
        label="Preferred area"
        variant="field"
        anyLabel="Open to suggestions"
        defaultValue={property?.area}
        options={areas.map((a) => ({ value: a.slug, label: a.name }))}
      />

      <div className="md:col-span-2">
        <label htmlFor={`${id}-message`} className={label}>
          Message
        </label>
        <textarea id={`${id}-message`} name="message" rows={3} className={`${input(false)} resize-none`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-6 md:col-span-2">
        <p className="max-w-[40ch] text-xs leading-relaxed text-taupe">
          We use your details only to reply to this enquiry.
        </p>
        <button type="submit" className={buttonClass("primary")}>
          Send enquiry
        </button>
      </div>
    </form>
  );
}
