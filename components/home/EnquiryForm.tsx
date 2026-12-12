"use client";

import { Suspense, useCallback, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { sendEnquiry } from "@/app/actions/enquiry";
import { areas } from "@/content/areas";
import { track } from "@/lib/analytics";
import {
  CONTACT_OPTIONS,
  DEFAULT_CONTACT,
  FIELD_ORDER,
  HONEYPOT_FIELD,
  PHONE_HINT,
  successLines,
  type ContactBy,
  type EnquiryField,
  type EnquiryState,
  type FieldErrors,
} from "@/lib/enquiry-fields";

import type * as EnquiryRules from "@/lib/enquiry";

/** The zod validator loads on first focus or submit, keeping zod out of the page's initial JS. */
const loadValidator = () => import("@/lib/enquiry").then((m) => m.parseEnquiry);
import { PROPERTY_TYPES } from "@/lib/format";
import { whatsappHref } from "@/lib/whatsapp";
import { Select } from "@/components/ui/Select";
import { buttonClass } from "@/components/ui/Button";
import { WhatsAppMark } from "@/components/ui/icons";
import { TURNSTILE_SITE_KEY, Turnstile, type TurnstileHandle } from "@/components/forms/Turnstile";
import { PropertyFromUrl } from "./PropertyFromUrl";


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

/** "Interested in" chips: the four types, then "Not sure" (empty value). */
const INTEREST_CHIPS = [...PROPERTY_TYPES.map((t) => ({ value: t.value, label: t.label })), { value: "", label: "Not sure" }];

/**
 * A single-choice row of tap chips: real radio inputs (arrow keys, form
 * value, screen readers), drawn as 44px chips.
 */
function Chips({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset>
      <legend className={label}>{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value || "none"} className="relative">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
            <span className="inline-flex min-h-11 cursor-pointer items-center rounded-sm px-4 text-sm text-espresso ring-1 ring-espresso/20 transition-colors duration-500 ease-std select-none hover:ring-espresso/45 peer-checked:bg-olive peer-checked:text-linen peer-checked:ring-olive peer-focus-visible:ring-2 peer-focus-visible:ring-clay peer-focus-visible:ring-offset-2">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** "+ Add email" / "+ Add a note": reveals an optional field. */
function AddField({ onClick, controls, children }: { onClick: () => void; controls: string; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={false}
      aria-controls={controls}
      className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-clay transition-colors duration-500 ease-std hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
    >
      <span aria-hidden className="text-base leading-none">+</span>
      {children}
    </button>
  );
}
const input = (invalid: boolean) =>
  `mt-1.5 w-full border-b bg-transparent py-3 text-base text-espresso placeholder:text-taupe/70 transition-colors duration-500 focus:border-clay focus:outline-none ${
    invalid ? "border-clay" : "border-espresso/20 hover:border-espresso/40"
  }`;

/** The listing an enquiry is about, from /contact?property=<slug>. */
export type EnquiryProperty = { slug: string; name: string; type: string; area: string };

/**
 * Section 12 form. Browser checks give instant feedback; the `sendEnquiry`
 * server action re-validates (zod), checks the honeypot and Turnstile, and
 * emails the enquiry through Resend. Success is shown only when it was sent.
 * With `fromUrl` (the contact page), a listing from ?property=<slug> shows an
 * "Enquiring about" chip, pre-selects type and area (unless already chosen)
 * and carries the slug in a hidden `property` field. The listing arrives
 * after hydration, without remounting the form.
 */
export function EnquiryForm({
  fromUrl = false,
  placement = "home",
  interest: presetInterest = "",
}: {
  fromUrl?: boolean;
  /** GA4 `form_location` for generate_lead. */
  placement?: string;
  /** "Interested in" pre-selected (a category's requirement page). */
  interest?: string;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const token = useRef<string | null>(null);
  // Send stays disabled ("Verifying…") until Turnstile hands over a token.
  const [verified, setVerified] = useState(!TURNSTILE_SITE_KEY);
  // A widget problem before the visitor has touched the form waits until they
  // do: the message then appears with their own input (no unexpected layout shift).
  const [widgetProblem, setWidgetProblem] = useState(false);
  const [touched, setTouched] = useState(false);
  const touch = () => {
    if (!touched) setTouched(true);
  };

  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<EnquiryState>({ status: "idle" });
  const [sending, startSending] = useTransition();
  const [about, setAbout] = useState<EnquiryProperty>();
  const [interest, setInterest] = useState(presetInterest);
  const [area, setArea] = useState("");
  const [contactBy, setContactBy] = useState<ContactBy>(DEFAULT_CONTACT);
  const [addEmail, setAddEmail] = useState(false);
  const [addNote, setAddNote] = useState(false);
  const picked = useRef({ interest: false, area: false });

  // Stable, so PropertyFromUrl's effect only re-runs when the slug changes.
  const applyProperty = useCallback((p: EnquiryProperty | undefined) => {
    setAbout(p);
    if (!p) return;
    if (!picked.current.interest) setInterest(p.type);
    if (!picked.current.area) setArea(p.area);
  }, []);

  // ?interest= pre-selects "Interested in", unless the visitor has already chosen.
  const applyInterest = useCallback((value: string) => {
    if (!picked.current.interest) setInterest(value);
  }, []);

  function clearProperty() {
    setAbout(undefined);
    // Drop ?property= without a navigation; Next keeps useSearchParams in sync.
    const url = new URL(window.location.href);
    url.searchParams.delete("property");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }
  const busy = sending;
  const verifying = !verified && !sending;

  const err = (f: EnquiryField) => `${id}-${f}-error`;
  const whatsapp = whatsappHref(
    about ? `Hello Dhaarvi Realty, I'd like to know more about ${about.name}.` : undefined,
  );

  function focusFirst(found: FieldErrors) {
    const first = FIELD_ORDER.find((f) => found[f]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  function submit(el: HTMLFormElement) {
    const data = new FormData(el);
    startSending(async () => {
      const next = await sendEnquiry({ status: "idle" }, data);
      setResult(next);
      if (next.status === "sent") {
        track("generate_lead", { form_location: placement, property_name: about?.name });
        return;
      }
      // Each Turnstile token works once: get a fresh one for the next try.
      token.current = null;
      if (TURNSTILE_SITE_KEY) setVerified(false);
      turnstile.current?.reset();
      if (next.status === "invalid") {
        setErrors(next.errors);
        focusFirst(next.errors);
      }
    });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const el = e.currentTarget;
    const data = new FormData(el);
    void loadValidator().then((parseEnquiry) => validateAndSend(el, parseEnquiry(data)));
  }

  function validateAndSend(el: HTMLFormElement, check: ReturnType<typeof EnquiryRules.parseEnquiry>) {
    const found = check.ok ? {} : check.errors;
    setErrors(found);
    if (!check.ok) {
      focusFirst(found);
      return;
    }
    // Send is disabled until the token arrives; this catches Enter in a field.
    if (TURNSTILE_SITE_KEY && !token.current) {
      setResult({ status: "unverified" });
      return;
    }
    setResult({ status: "idle" });
    submit(el);
  }

  if (result.status === "sent") {
    const [thanks, next] = successLines(result.firstName, result.contactBy);
    return (
      <div
        role="status"
        tabIndex={-1}
        ref={(el) => el?.focus()}
        data-track-area="enquiry-success"
        data-property={about?.name}
        className="flex h-full flex-col justify-center py-6 focus:outline-none md:py-10"
      >
        <p className="text-[11px] font-medium tracking-tagline text-tagline-light uppercase">Enquiry received</p>
        <p className="mt-5 font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.1] text-olive">
          {thanks}
          <br />
          <em className="text-clay italic">{next}</em>
        </p>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "mt-8 self-start", "sm")}>
          <WhatsAppMark />
          Chat on WhatsApp
        </a>
      </div>
    );
  }

  const failure =
    result.status === "unverified" || (widgetProblem && touched)
      ? "Please tick the verification box above."
      : result.status === "error"
        ? "We couldn't send your enquiry just now. Please try again, or message us on WhatsApp."
        : null;

  // Optional fields open by themselves when they hold an error.
  const showEmail = addEmail || !!errors.email;
  const showNote = addNote || !!errors.message;
  const reveal = (set: (v: boolean) => void, field: string) => {
    set(true);
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus());
  };

  return (
    <form
      ref={form}
      noValidate
      onSubmit={onSubmit}
      onPointerDownCapture={touch}
      onKeyDownCapture={touch}
      onFocusCapture={() => void loadValidator()}
      aria-label="Enquiry"
      data-enquiry-form
      aria-busy={busy}
      data-track-area="enquiry-form"
      data-property={about?.name}
      className="relative grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2 md:gap-y-8"
    >
      {fromUrl && (
        <Suspense fallback={null}>
          <PropertyFromUrl onChange={applyProperty} onInterest={applyInterest} />
        </Suspense>
      )}

      {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this field empty
          <input name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {about && (
        <div className="md:col-span-2">
          <input type="hidden" name="property" value={about.slug} />
          <p className="inline-flex max-w-full items-center gap-2 rounded-sm bg-sage-tint pl-4 text-sm text-olive">
            <span className="shrink-0 text-[10px] font-medium tracking-[0.2em] uppercase">Enquiring about</span>
            <span className="min-w-0 truncate font-medium">{about.name}</span>
            <button
              type="button"
              onClick={clearProperty}
              aria-label={`Remove ${about.name} from this enquiry`}
              className="grid size-11 shrink-0 place-items-center rounded-sm transition-colors duration-500 hover:bg-olive hover:text-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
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
          maxLength={100}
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
        <input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          maxLength={24}
          placeholder={PHONE_HINT}
          aria-invalid={!!errors.phone || undefined}
          aria-describedby={errors.phone ? err("phone") : undefined}
          className={input(!!errors.phone)}
        />
        <ErrorText id={err("phone")}>{errors.phone}</ErrorText>
      </div>

      <div className="md:col-span-2">
        <Chips
          legend="Interested in"
          name="interest"
          options={INTEREST_CHIPS}
          value={interest}
          onChange={(v) => {
            picked.current.interest = true;
            setInterest(v);
          }}
        />
      </div>

      <Select
        name="area"
        label="Preferred area"
        variant="field"
        anyLabel="Open to suggestions"
        value={area}
        onChange={(v) => {
          picked.current.area = true;
          setArea(v);
        }}
        options={areas.map((a) => ({ value: a.slug, label: a.name }))}
      />

      <Chips legend="Preferred contact" name="contactBy" options={CONTACT_OPTIONS} value={contactBy} onChange={(v) => setContactBy(v as ContactBy)} />

      {showEmail && (
        <div id={`${id}-email-row`} className="md:col-span-2">
          <label htmlFor={`${id}-email`} className={label}>
            Email <span className="tracking-normal normal-case text-taupe">(optional)</span>
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={200}
            aria-invalid={!!errors.email || undefined}
            aria-describedby={errors.email ? err("email") : undefined}
            className={input(!!errors.email)}
          />
          <ErrorText id={err("email")}>{errors.email}</ErrorText>
        </div>
      )}

      {showNote && (
        <div id={`${id}-note-row`} className="md:col-span-2">
          <label htmlFor={`${id}-message`} className={label}>
            Note <span className="tracking-normal normal-case text-taupe">(optional)</span>
          </label>
          <textarea
            id={`${id}-message`}
            name="message"
            rows={3}
            maxLength={2000}
            aria-invalid={!!errors.message || undefined}
            aria-describedby={errors.message ? err("message") : undefined}
            className={`${input(!!errors.message)} resize-none`}
          />
          <ErrorText id={err("message")}>{errors.message}</ErrorText>
        </div>
      )}

      {(!showEmail || !showNote) && (
        <div className="-my-2 flex flex-wrap gap-x-6 md:col-span-2 md:-my-3">
          {!showEmail && (
            <AddField controls={`${id}-email-row`} onClick={() => reveal(setAddEmail, "email")}>
              Add email
            </AddField>
          )}
          {!showNote && (
            <AddField controls={`${id}-note-row`} onClick={() => reveal(setAddNote, "message")}>
              Add a note
            </AddField>
          )}
        </div>
      )}

      {failure && (
        <div role="alert" className="rounded-sm border-l-2 border-clay bg-linen px-5 py-4 md:col-span-2">
          <p className="text-sm leading-relaxed text-espresso">{failure}</p>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-clay underline underline-offset-4 transition-colors duration-500 hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
          >
            <WhatsAppMark />
            Message us on WhatsApp
          </a>
        </div>
      )}

      <div className="md:col-span-2">
        {/* Above Send, always visible: Cloudflare may ask some visitors to tick it. */}
        <Turnstile
          ref={turnstile}
          className="mb-5"
          onToken={(t) => {
            token.current = t;
            setVerified(true);
            setWidgetProblem(false);
            setResult((r) => (r.status === "unverified" ? { status: "idle" } : r));
          }}
          onProblem={() => {
            // Already reset by the widget for a fresh attempt.
            token.current = null;
            setVerified(false);
            setWidgetProblem(true);
          }}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="max-w-[40ch] text-xs leading-relaxed text-taupe">We use your details only to reply to this enquiry.</p>
          <button
            type="submit"
            disabled={verifying}
            aria-disabled={busy || undefined}
            className={buttonClass("primary", `w-full sm:w-auto ${busy || verifying ? "cursor-wait opacity-80" : ""}`)}
          >
            {busy ? "Sending…" : verifying ? "Verifying…" : "Send enquiry"}
          </button>
        </div>
      </div>
      <p role="status" className="sr-only">
        {busy ? "Sending your enquiry…" : ""}
      </p>
    </form>
  );
}
