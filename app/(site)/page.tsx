import { Suspense } from "react";
import type { Metadata } from "next";
import { IntroLoader } from "@/components/home/IntroLoader";
import { Hero } from "@/components/home/Hero";
import { SearchBar } from "@/components/home/SearchBar";
import { Partners } from "@/components/home/Partners";
import { IntroFounder } from "@/components/home/IntroFounder";
import { TypeCards } from "@/components/home/TypeCards";
import { Featured } from "@/components/home/Featured";
import { Areas } from "@/components/home/Areas";
import { WhyDhaarvi } from "@/components/home/WhyDhaarvi";
import { Process } from "@/components/home/Process";
import { Testimonials } from "@/components/home/Testimonials";
import { Enquiry } from "@/components/home/Enquiry";
import { JsonLd } from "@/components/seo/JsonLd";
import { realEstateAgent } from "@/lib/schema";
import { getTestimonials } from "@/lib/testimonials";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Homepage: SPEC section 4, sections 1–12 (the footer comes from the root layout).
export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const testimonials = await getTestimonials();
  return (
    <>
      <JsonLd data={realEstateAgent()} />
      <IntroLoader />
      {process.env.NODE_ENV === "development" ? (
        <Suspense fallback={<div className="min-h-[100svh] bg-olive" />}>
          <DevHero searchParams={searchParams} />
        </Suspense>
      ) : (
        <Hero />
      )}
      <SearchBar />
      <Partners />
      {/* Below the first screen: laid out and painted only as they near the
          viewport (globals.css .cv-auto), so the first paint (LCP) isn't held
          up by layout of the whole page. */}
      <div className="cv-auto">
        <IntroFounder />
      </div>
      <div className="cv-auto">
        <TypeCards />
      </div>
      <div className="cv-auto">
        <Featured />
      </div>
      <div className="cv-auto">
        <Areas />
      </div>
      <div className="cv-auto">
        <WhyDhaarvi />
      </div>
      <div className="cv-auto">
        <Process />
      </div>
      <div className="cv-auto">
        <Testimonials {...testimonials} />
      </div>
      <div className="cv-auto">
        <Enquiry number={testimonials.items.length > 0 ? "08" : "07"} />
      </div>
    </>
  );
}

/**
 * Dev only: ?hero=a / ?hero=b preview the two hero redesigns (see
 * components/home/hero/DevHeroSwitch.tsx). In production NODE_ENV is fixed at
 * build time, so this import is dropped and the switch never ships.
 */
async function DevHero({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV !== "development") return <Hero />;
  const { DevHeroSwitch } = await import("@/components/home/hero/DevHeroSwitch");
  return <DevHeroSwitch searchParams={searchParams} />;
}
