import type { Metadata } from "next";
import Image from "next/image";
import { FadeUp, LineReveal } from "@/components/motion";
import { Eyebrow } from "@/components/home/SectionHeading";
import { SearchBar } from "@/components/home/SearchBar";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
};

/** 404 (SPEC 3): heading, search bar and links home and to properties. */
export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden bg-linen py-24 md:py-36">
      <div aria-hidden className="pointer-events-none absolute -right-[12%] -bottom-[20%] -z-10 w-[80vw] max-w-[760px] opacity-[0.07]">
        <Image src="/brand/emblem-gold.png" alt="" width={565} height={424} className="h-auto w-full" />
      </div>

      <div className="container-site">
        <FadeUp>
          <Eyebrow>Error 404</Eyebrow>
        </FadeUp>
        <LineReveal
          as="h1"
          className="mt-6 font-display text-[clamp(3.25rem,7vw,6.5rem)] leading-[0.98] font-normal text-olive"
          lines={["Page not", <em key="accent" className="text-clay italic">found.</em>]}
        />
        <FadeUp delay={0.3}>
          <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-espresso md:mt-8 md:text-[17px]">
            The page you were looking for has moved or no longer exists. Search our residences, or head back home.
          </p>
        </FadeUp>
        <FadeUp delay={0.4} className="mt-8 flex flex-wrap gap-4 md:mt-10">
          <ButtonLink href="/" arrow>
            Home
          </ButtonLink>
          <ButtonLink href="/properties" variant="outline">
            Browse properties
          </ButtonLink>
        </FadeUp>
      </div>

      <div className="mt-16 md:mt-20">
        <SearchBar overlap={false} />
      </div>
    </section>
  );
}
