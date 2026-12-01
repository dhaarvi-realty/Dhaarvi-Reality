import type { ImageRef, Stat, TeamMember } from "@/lib/types";
import { sample } from "./credits";

// Homepage copy. Headings are design copy; every fact is a [PLACEHOLDER]
// until the client supplies it (SPEC 8).

export const hero: { intro: string; image: ImageRef } = {
  intro: "[PLACEHOLDER] One-line introduction to Dhaarvi Realty.",
  image: sample("hero-tower.webp", "Slender residential tower against a pale evening sky (sample photo)"),
};

export const founder: TeamMember & { story: string[] } = {
  name: "[PLACEHOLDER] Founder name",
  role: "Founder",
  photo: sample("founder-portrait.webp", "Portrait placeholder for the founder (sample photo)"),
  bio: "[PLACEHOLDER]",
  story: [
    "[PLACEHOLDER] Opening paragraph of the founder's story: who they are and why Dhaarvi exists.",
    "[PLACEHOLDER] Second paragraph: how Dhaarvi works with buyers and with developers.",
  ],
};

/** Real numbers only (SPEC 4.5). The stats block hides while this is empty. */
export const stats: Stat[] = [];

export const homeTypes = {
  apartments: sample("type-apartments.webp", "Modern apartment building with timber balconies (sample photo)"),
  villas: sample("type-villas.webp", "White villa beside a swimming pool (sample photo)"),
};

export const whyDhaarvi = {
  quote: "[PLACEHOLDER] A pull quote from the founder on how Dhaarvi works with buyers.",
  attribution: "[PLACEHOLDER] Founder name",
  reasons: [
    { title: "Curated selection", text: "[PLACEHOLDER] One line on this reason." },
    { title: "Personal guidance", text: "[PLACEHOLDER] One line on this reason." },
    { title: "Location insight", text: "[PLACEHOLDER] One line on this reason." },
    { title: "Transparency", text: "[PLACEHOLDER] One line on this reason." },
    { title: "End-to-end support", text: "[PLACEHOLDER] One line on this reason." },
  ],
};

export const process = [
  { title: "Understand", text: "[PLACEHOLDER] One line on this step." },
  { title: "Discover", text: "[PLACEHOLDER] One line on this step." },
  { title: "Evaluate", text: "[PLACEHOLDER] One line on this step." },
  { title: "Own", text: "[PLACEHOLDER] One line on this step." },
];

export const enquiryImage = sample("enquiry-interior.webp", "Calm living room with leather lounge chairs (sample photo)");
