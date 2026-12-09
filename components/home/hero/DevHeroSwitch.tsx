import { hero } from "@/content/home";
import { heroAreas, heroSlides, heroStat } from "@/lib/hero";
import { Hero } from "../Hero";
import { HeroArch } from "./HeroArch";
import { HeroShowcase } from "./HeroShowcase";

/**
 * Dev-only hero comparison: /?hero=a (Cinematic Showcase), /?hero=b
 * (Editorial Arch), anything else the current hero. Loaded only by
 * `npm run dev` (app/(site)/page.tsx); production builds never import it, and
 * scripts/check-content.mjs fails the build check if they ever do.
 */
export async function DevHeroSwitch({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const choice = (await searchParams).hero;
  if (choice === "a") return <HeroShowcase slides={heroSlides} intro={hero.intro} stat={heroStat} />;
  if (choice === "b") return <HeroArch areas={heroAreas} intro={hero.intro} stat={heroStat} />;
  return <Hero />;
}
