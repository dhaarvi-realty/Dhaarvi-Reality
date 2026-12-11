import type { Metadata } from "next";
import { launchingMetadata } from "@/lib/seo";
import Image from "next/image";
import { EMBLEM_SIZES } from "@/lib/emblem";
import { settings } from "@/content/settings";
import { formatLaunch, launchTime } from "@/lib/launch";
import { telHref, whatsappHref } from "@/lib/whatsapp";
import { FadeUp, LineReveal } from "@/components/motion";
import { Logo } from "@/components/layout/Logo";
import { buttonClass } from "@/components/ui/Button";
import { PhoneIcon, WhatsAppMark } from "@/components/ui/icons";
import { Countdown } from "./Countdown";

export const metadata: Metadata = launchingMetadata;

const TAGLINE = "BUILDING TRUST • CREATING LANDMARKS";

/**
 * Holding page shown on dhaarvirealty.in before LAUNCH_AT (proxy.ts rewrites
 * every page there). Outside the (site) group, so no header or footer.
 * LAUNCH_AT is read at build time; changing it needs a redeploy, as does the proxy's copy.
 */
export default function LaunchingPage() {
  const at = launchTime();
  const tel = telHref();

  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col overflow-hidden bg-olive text-linen">
      {/* Champagne frame, inset 28px (12px on small screens), as in the hero. */}
      <div aria-hidden className="pointer-events-none absolute inset-3 z-20 border border-champagne/50 md:inset-7" />
      {/* Emblem watermark */}
      <div aria-hidden className="pointer-events-none absolute -right-[10%] -bottom-[14%] -z-10 w-[90vw] max-w-[min(880px,var(--emblem-max))] opacity-[0.06]">
        {/* Largest image on the page, so it's the LCP: eager, not lazy. */}
        <Image src="/brand/emblem-light.png" alt="" width={566} height={426} sizes={EMBLEM_SIZES} loading="eager" className="h-auto w-full" />
      </div>

      <main id="main" className="container-site flex flex-1 flex-col items-center justify-center py-20 text-center md:py-24">
        <FadeUp>
          <Logo tone="light" eager placement="launching" />
        </FadeUp>
        <FadeUp delay={0.1}>
          <p className="mt-6 text-[10px] tracking-tagline text-tagline-dark uppercase md:text-[11px]">{TAGLINE}</p>
        </FadeUp>

        <LineReveal
          as="h1"
          delay={0.15}
          className="mt-10 font-display text-[clamp(3.25rem,7vw,6.5rem)] leading-[0.98] font-normal text-linen md:mt-14"
          lines={["A new address", <em key="accent" className="text-champagne italic">for landmark homes.</em>]}
        />

        <FadeUp delay={0.4}>
          <p className="mt-8 text-[11px] font-medium tracking-tagline text-champagne uppercase md:mt-10">
            {at ? `Launching on ${formatLaunch(at)}` : "Launching soon"}
          </p>
        </FadeUp>

        {at && (
          <FadeUp delay={0.5} className="mt-8 w-full md:mt-10">
            <Countdown target={at} />
          </FadeUp>
        )}

        <FadeUp delay={0.6} className="mt-12 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center md:mt-14 md:gap-4">
          {tel && (
            <a href={tel} className={buttonClass("onDark")} data-track-area="launching">
              <PhoneIcon />
              Call {settings.phone}
            </a>
          )}
          <a
            href={whatsappHref("Hello Dhaarvi Realty, I saw your website is launching soon and I'd like to know more.")}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("outlineOnDark")}
            data-track-area="launching"
          >
            <WhatsAppMark />
            WhatsApp
          </a>
        </FadeUp>
      </main>
    </div>
  );
}
