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

// Homepage: SPEC section 4, sections 1–12 (the footer comes from the root layout).
export default function HomePage() {
  return (
    <>
      <IntroLoader />
      <Hero />
      <SearchBar />
      <Partners />
      <IntroFounder />
      <TypeCards />
      <Featured />
      <Areas />
      <WhyDhaarvi />
      <Process />
      <Testimonials />
      <Enquiry />
    </>
  );
}
