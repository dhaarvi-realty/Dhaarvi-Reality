import type { Metadata } from "next";
import { PAGES, pageMetadata } from "@/lib/seo";
import { IntroLoader } from "@/components/home/IntroLoader";
import { Hero } from "@/components/home/Hero";
import { hero } from "@/content/home";
import { heroSlides, heroStat } from "@/lib/hero";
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
import { realEstateAgent, webSite } from "@/lib/schema";
import { getTestimonials } from "@/lib/testimonials";

export const metadata: Metadata = pageMetadata(PAGES.home);

// Homepage: SPEC section 4, sections 1–12 (the footer comes from the root layout).
export default async function HomePage() {
  const testimonials = await getTestimonials();
  return (
    <>
      <JsonLd data={webSite()} />
      <JsonLd data={realEstateAgent()} />
      <IntroLoader />
      <Hero slides={heroSlides} intro={hero.intro} stat={heroStat} />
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

