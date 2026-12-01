import Image from "next/image";
import { FadeUp, LineReveal, Stagger, Unmask } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import { readTokens } from "@/lib/tokens";

// Temporary Phase 0 page: shows every token from styles/tokens.css so the
// Tailwind mapping can be checked by eye. Replaced by the homepage in Phase 2.

// Full class strings are written out so Tailwind can see them.
const colours = [
  { token: "linen", cls: "bg-linen" },
  { token: "sand", cls: "bg-sand" },
  { token: "sage-tint", cls: "bg-sage-tint" },
  { token: "white", cls: "bg-white" },
  { token: "olive", cls: "bg-olive" },
  { token: "olive-deep", cls: "bg-olive-deep" },
  { token: "sage", cls: "bg-sage" },
  { token: "clay", cls: "bg-clay" },
  { token: "clay-hover", cls: "bg-clay-hover" },
  { token: "espresso", cls: "bg-espresso" },
  { token: "taupe", cls: "bg-taupe" },
  { token: "gold-rich", cls: "bg-gold-rich" },
  { token: "gold-light", cls: "bg-gold-light" },
  { token: "champagne", cls: "bg-champagne" },
  { token: "tagline-on-light", cls: "bg-tagline-light" },
  { token: "tagline-on-dark", cls: "bg-tagline-dark" },
] as const;

const TAGLINE = "BUILDING TRUST • CREATING LANDMARKS";

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-body text-[11px] font-medium uppercase tracking-tagline text-tagline-light">
      <span aria-hidden className="h-px w-8 bg-tagline-light" />
      {children}
    </p>
  );
}

export default function TokensPage() {
  const tokens = readTokens();
  const byName = new Map(tokens.map((t) => [t.name, t]));
  const nonColour = tokens.filter((t) => !t.value.startsWith("#"));

  return (
    <div>
      {/* Temporary hero (Phase 1): lets the transparent header be checked. Phase 2 replaces it. */}
      <section className="flex min-h-[85svh] items-end bg-olive text-linen">
        <div className="container-site pt-40 pb-24 md:pb-32">
          <FadeUp>
            <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-tagline text-tagline-dark">
              <span aria-hidden className="h-px w-8 bg-current" />
              {TAGLINE}
            </p>
          </FadeUp>
          <LineReveal
            as="h1"
            className="mt-6 font-display text-[clamp(3.25rem,7vw,6.5rem)] font-normal leading-[0.98] text-linen"
            lines={["Find your place.", <em key="accent" className="text-champagne italic">Own your landmark.</em>]}
          />
          <FadeUp delay={0.3}>
            <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-sand md:text-[17px]">
              [PLACEHOLDER] One-line intro. This hero is a stand-in so the header can be checked; the
              real hero arrives in Phase 2.
            </p>
          </FadeUp>
          <FadeUp delay={0.4} className="mt-10 flex flex-wrap gap-4">
            <ButtonLink href="/properties" variant="onDark" arrow>
              Explore properties
            </ButtonLink>
            <ButtonLink href="/contact" variant="outlineOnDark">
              Talk to us
            </ButtonLink>
          </FadeUp>
        </div>
      </section>

      {/* Motion primitives check */}
      <section className="container-site py-24 md:py-36">
        <Label>Phase 1 · Motion primitives</Label>
        <LineReveal
          className="mt-6 font-display text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.05] text-olive"
          lines={["LineReveal, FadeUp", <em key="accent" className="text-clay italic">and Unmask.</em>]}
        />
        <div className="mt-12 grid gap-6 md:grid-cols-[7fr_5fr] md:items-center">
          <Unmask className="rounded-sm">
            <div className="grid aspect-[4/3] place-items-center bg-sand">
              <Image src="/brand/emblem-gold.png" alt="" width={565} height={424} className="w-1/3" />
            </div>
          </Unmask>
          <Stagger as="ul" itemAs="li" className="space-y-4">
            {["FadeUp: 28px rise (16px on mobile), 0.9s", "Stagger: 0.08s between siblings", "Reduced motion: 0.2s fade only"].map(
              (text) => (
                <span key={text} className="block rounded-sm bg-white p-5 text-sm">
                  {text}
                </span>
              ),
            )}
          </Stagger>
        </div>
      </section>

      {/* Intro */}
      <section className="container-site py-24 md:py-36">
        <Label>Phase 0 · Token check</Label>
        <h2 className="mt-6 font-display text-[clamp(3.25rem,7vw,6.5rem)] font-normal leading-[0.98] text-olive">
          Linen &amp; Olive
          <br />
          <em className="text-clay">tokens on screen.</em>
        </h2>
        <p className="mt-6 max-w-[60ch] text-base leading-relaxed text-taupe md:text-[17px]">
          Every value below is read from styles/tokens.css and rendered through its Tailwind
          class. If a swatch looks wrong, the mapping in app/globals.css is wrong.
        </p>
      </section>

      {/* Colours */}
      <section className="bg-sand py-24 md:py-36">
        <div className="container-site">
          <Label>Colours</Label>
          <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
            {colours.map(({ token, cls }) => {
              const t = byName.get(token);
              return (
                <li key={token} className="overflow-hidden rounded-sm bg-white">
                  <div className={`h-24 border-b border-sand md:h-32 ${cls}`} />
                  <div className="p-4">
                    <p className="font-display text-2xl leading-tight text-olive">{token}</p>
                    <p className="mt-1 font-mono text-xs text-espresso">{t?.value ?? "missing"}</p>
                    <p className="mt-1 font-mono text-xs text-taupe">{cls}</p>
                    {t?.note && <p className="mt-2 text-xs leading-snug text-taupe">{t.note}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Type */}
      <section className="container-site py-24 md:py-36">
        <Label>Type</Label>
        <div className="mt-10 space-y-10">
          <div>
            <p className="font-mono text-xs text-taupe">font-display · display clamp(3.25rem, 7vw, 6.5rem)</p>
            <p className="mt-2 font-display text-[clamp(3.25rem,7vw,6.5rem)] font-normal leading-[0.98] text-olive">
              Find your place.
              <br />
              <em className="text-clay">Own your landmark.</em>
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-taupe">font-display · H2 clamp(2.5rem, 4.5vw, 3.75rem) · 500</p>
            <p className="mt-2 font-display text-[clamp(2.5rem,4.5vw,3.75rem)] font-medium leading-[1.05] text-olive">
              Two ways to call it home
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-taupe">font-display · H3 clamp(1.75rem, 3vw, 3rem)</p>
            <p className="mt-2 font-display text-[clamp(1.75rem,3vw,3rem)] text-olive">[PLACEHOLDER] residence name</p>
          </div>
          <div>
            <p className="font-mono text-xs text-taupe">font-body · Inter 300 / 400 / 500 / 600</p>
            <p className="mt-2 max-w-[60ch] text-base leading-relaxed md:text-[17px]">
              <span className="font-light">Light 300. </span>
              <span className="font-normal">Regular 400 body text in espresso on linen. </span>
              <span className="font-medium">Medium 500. </span>
              <span className="font-semibold">Semibold 600.</span>
            </p>
            <p className="mt-2 text-base leading-relaxed text-taupe md:text-[17px]">Secondary text in taupe.</p>
          </div>
        </div>
      </section>

      {/* Tagline on light and dark */}
      <section className="grid md:grid-cols-2">
        <div className="bg-linen px-6 py-16 text-center ring-1 ring-sand">
          <p className="text-[13px] uppercase tracking-tagline text-tagline-light">{TAGLINE}</p>
          <p className="mt-3 font-mono text-xs text-taupe">text-tagline-light · tracking-tagline</p>
        </div>
        <div className="bg-olive px-6 py-16 text-center">
          <p className="text-[13px] uppercase tracking-tagline text-tagline-dark">{TAGLINE}</p>
          <p className="mt-3 font-mono text-xs text-champagne">text-tagline-dark · tracking-tagline</p>
          <p className="mt-6 font-display text-4xl text-champagne">
            Let&apos;s find your <em>landmark.</em>
          </p>
        </div>
      </section>

      {/* Motion, radius, shadow, container */}
      <section className="bg-sand py-24 md:py-36">
        <div className="container-site">
          <Label>Motion · Layout</Label>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              { name: "ease-luxe", cls: "ease-luxe" },
              { name: "ease-std", cls: "ease-std" },
            ].map(({ name, cls }) => (
              <button
                key={name}
                type="button"
                className="group rounded-sm bg-white p-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay"
              >
                <p className="font-mono text-xs text-taupe">
                  {cls} · {byName.get(name)?.value} · hover or focus
                </p>
                <div className="@container relative mt-4 h-10 overflow-hidden rounded-sm bg-sage-tint">
                  <span
                    className={`absolute inset-y-0 left-0 w-10 bg-olive transition-transform duration-[1100ms] motion-reduce:duration-200 group-hover:translate-x-[calc(100cqw-2.5rem)] group-focus-visible:translate-x-[calc(100cqw-2.5rem)] ${cls}`}
                  />
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-sm bg-white p-6 shadow-raised">
              <p className="font-mono text-xs text-taupe">shadow-raised · rounded-sm</p>
              <p className="mt-2 text-sm">{byName.get("shadow-raised")?.value}</p>
              <p className="mt-1 text-sm">radius-sm: {byName.get("radius-sm")?.value}</p>
            </div>
            <div className="flex gap-3">
              <span className="inline-flex items-center rounded-sm bg-clay px-6 py-4 text-xs uppercase tracking-[0.18em] text-linen transition-colors duration-500 ease-std hover:bg-clay-hover">
                Clay button
              </span>
              <span className="inline-flex items-center rounded-sm bg-olive px-6 py-4 text-xs uppercase tracking-[0.18em] text-champagne">
                <span className="rounded-sm bg-champagne px-3 py-1 text-olive">On olive</span>
              </span>
            </div>
          </div>
        </div>

        {/* Container: outer box is full width, inner tint is container-site */}
        <div className="mt-6 bg-olive-deep">
          <div className="container-site">
            <div className="bg-olive py-5 text-center font-mono text-xs text-champagne">
              container-site · max {byName.get("container")?.value} · padding 24 / 40 / 64px
            </div>
          </div>
        </div>
      </section>

      {/* Every token, raw */}
      <section className="container-site py-24 md:py-36">
        <Label>Other tokens</Label>
        <dl className="mt-8 divide-y divide-sand border-y border-sand">
          {nonColour.map((t) => (
            <div key={t.name} className="grid gap-1 py-3 md:grid-cols-[14rem_1fr]">
              <dt className="font-mono text-xs text-olive">--{t.name}</dt>
              <dd className="font-mono text-xs break-all text-espresso">{t.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
