"use client";

import { Suspense, useCallback, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { sendEnquiry } from "@/app/actions/enquiry";
import { areas } from "@/content/areas";
import { track } from "@/lib/analytics";
import { FIELD_ORDER, HONEYPOT_FIELD, PHONE_HINT, type EnquiryField, type EnquiryState, type FieldErrors } from "@/lib/enquiry-fields";

import type * as EnquiryRules from "@/lib/enquiry";

/** The zod validator loads on first focus or submit, keeping zod out of the page's initial JS. */
const loadValidator = () => import("@/lib/enquiry").then((m) => m.parseEnquiry);
import { interestOptions } from "@/lib/category";
import { whatsappHref } from "@/lib/whatsapp";
import { Select } from "@/components/ui/Select";
import { buttonClass } from "@/components/ui/Button";
import { WhatsAppMark } from "@/components/ui/icons";
import { TURNSTILE_SITE_KEY, Turnstile, type TurnstileHandle } from "@/components/forms/Turnstile";
import { PropertyFromUrl } from "./PropertyFromUrl";

/** How long to wait for an invisible Turnstile check before giving up. */
const TOKEN_TIMEOUT_MS = 15000;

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
}: {
  fromUrl?: boolean;
  /** GA4 `form_location` for generate_lead. */
  placement?: string;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const token = useRef<string | null>(null);
  const tokenTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<EnquiryState>({ status: "idle" });
  const [waiting, setWaiting] = useState(false);
  const [sending, startSending] = useTransition();
  const [about, setAbout] = useState<EnquiryProperty>();
  const [interest, setInterest] = useState("");
  const [area, setArea] = useState("");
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
  const busy = sending || waiting;

  const err = (f: EnquiryField) => `${id}-${f}-error`;
  const whatsapp = whatsappHref(
    about ? `Hello Dhaarvi Realty, I'd like to know more about ${about.name}.` : undefined,
  );

  function focusFirst(found: FieldErrors) {
    const first = FIELD_ORDER.find((f) => found[f]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  function stopWaiting() {
    if (tokenTimer.current) clearTimeout(tokenTimer.current);
    tokenTimer.current = null;
    setWaiting(false);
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
    setResult({ status: "idle" });
    // The invisible check usually finishes while the visitor types. If not,
    // wait for the token and submit as soon as it arrives.
    if (TURNSTILE_SITE_KEY && !token.current) {
      if (waiting) return;
      setWaiting(true);
      tokenTimer.current = setTimeout(() => {
        stopWaiting();
        setResult({ status: "unverified" });
      }, TOKEN_TIMEOUT_MS);
      return;
    }
    submit(el);
  }

  if (result.status === "sent") {
    return (
      <div
        role="status"
        tabIndex={-1}
        ref={(el) => el?.focus()}
        data-track-area="enquiry-success"
        data-property={about?.name}
        className="flex h-full flex-col justify-center py-10 focus:outline-none"
      >
        <p className="text-[11px] font-medium tracking-tagline text-tagline-light uppercase">Enquiry received</p>
        <p className="mt-5 font-display text-4xl leading-tight text-olive md:text-5xl">
          Thank you{result.firstName ? `, ${result.firstName}` : ""}.<br />
          <em className="text-clay italic">We&apos;ll be in touch.</em>
        </p>
        <p className="mt-6 max-w-[44ch] text-base leading-relaxed text-taupe">
          Prefer to talk now? Message us on WhatsApp and we&apos;ll pick up from there.
        </p>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "mt-8 self-start")}>
          <WhatsAppMark />
          Chat on WhatsApp
        </a>
      </div>
    );
  }

  const failure =
    result.status === "unverified"
      ? "Couldn't verify, please try again."
      : result.status === "error"
        ? "We couldn't send your enquiry just now. Please try again, or message us on WhatsApp."
        : null;

  return (
    <form
      ref={form}
      noValidate
      onSubmit={onSubmit}
      onFocusCapture={() => void loadValidator()}
      aria-label="Enquiry"
      data-enquiry-form
      aria-busy={busy}
      data-track-area="enquiry-form"
      data-property={about?.name}
      className="relative grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-2"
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
          <p className="inline-flex max-w-full items-center gap-3 rounded-sm bg-sage-tint py-2 pr-2 pl-4 text-sm text-olive">
            <span className="shrink-0 text-[10px] font-medium tracking-[0.2em] uppercase">Enquiring about</span>
            <span className="min-w-0 truncate font-medium">{about.name}</span>
            <button
              type="button"
              onClick={clearProperty}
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

      <Select
        name="interest"
        label="Interested in"
        variant="field"
        anyLabel="Not sure yet"
        value={interest}
        onChange={(v) => {
          picked.current.interest = true;
          setInterest(v);
        }}
        // Only types with listings ("Plots", "Commercial space" appear with the first listing).
        options={interestOptions()}
      />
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

      <div className="md:col-span-2">
        <label htmlFor={`${id}-message`} className={label}>
          Message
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

      {failure && (
        <div role="alert" className="rounded-sm border-l-2 border-clay bg-linen px-5 py-4 md:col-span-2">
          <p className="text-sm leading-relaxed text-espresso">{failure}</p>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-2 rounded-sm text-sm font-medium text-clay underline underline-offset-4 transition-colors duration-500 hover:text-clay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
          >
            <WhatsAppMark />
            Message us on WhatsApp
          </a>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-6 md:col-span-2">
        <p className="max-w-[40ch] text-xs leading-relaxed text-taupe">
          We use your details only to reply to this enquiry.
        </p>
        <button type="submit" aria-disabled={busy || undefined} className={buttonClass("primary", busy ? "cursor-wait opacity-80" : "")}>
          {busy ? "Sending…" : "Send enquiry"}
        </button>
      </div>
      <p role="status" className="sr-only">
        {busy ? "Sending your enquiry…" : ""}
      </p>

      {/* Last row: zero height unless Cloudflare needs the visitor to click. */}
      <Turnstile
        ref={turnstile}
        className="md:col-span-2"
        onToken={(t) => {
          token.current = t;
          if (tokenTimer.current) {
            stopWaiting();
            if (form.current) submit(form.current);
          }
        }}
        onExpire={() => {
          token.current = null;
        }}
        onError={() => {
          token.current = null;
          if (tokenTimer.current) {
            stopWaiting();
            setResult({ status: "unverified" });
          }
        }}
      />
    </form>
  );
}
