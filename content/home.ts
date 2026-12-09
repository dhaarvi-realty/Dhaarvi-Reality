import type { ImageRef, Stat, TeamMember } from "@/lib/types";
import { atmosphere } from "./credits";

// Homepage and About copy. Facts only from what the client has confirmed:
// Hyderabad, the five developers and the five areas. Anything not yet supplied
// (founder, stats, quotes) is left empty and its block hides itself.
//
// CLIENT REVIEW: the Why Dhaarvi reasons and Process steps describe the
// service in plain words. They make no claims or numbers, but the client
// should confirm they match how Dhaarvi works before launch.

export const hero: { intro: string; image: ImageRef } = {
  intro: "Homes by Prestige, Godrej, Brigade, Vaishnaoi and Sreenivasa across Hyderabad, with one point of contact from the first call to the keys.",
  image: atmosphere("hero-tower.webp", "Slender residential tower against a pale evening sky"),
};

/**
 * Hero focal points per project cover (CSS object-position), so the building
 * stays in frame. `portrait`: phones and tablets held upright, where a tall
 * crop shows under half of a 16:9 image's width. `landscape`: laptops and
 * desktops, where the image fills the right 70% of the hero. Checked in docs/hero-review.html. Omitted = centre.
 */
export const heroFocus: Record<string, { portrait?: string; landscape?: string }> = {
  "the-prestige-city": { portrait: "50% 50%", landscape: "45% 30%" },
  "prestige-golden-grove": { portrait: "48% 50%", landscape: "50% 40%" },
  "brigade-barcelona": { portrait: "49% 50%", landscape: "50% 35%" },
  "vaishnaoi-southwoods": { portrait: "45% 50%", landscape: "50% 50%" },
  "godrej-brooklyn-avenue": { portrait: "57% 50%", landscape: "55% 40%" },
  "sonthalia-ecorise-by-sreenivasa": { portrait: "50% 50%", landscape: "60% 50%" },
};

/** Founder block (name, portrait, own story). Null until the client supplies it; About then shows `story` only. */
export const founder: (TeamMember & { story: string[] }) | null = null;

/** Short factual story used while there's no founder block. */
export const story: string[] = [
  "Dhaarvi Realty is a Hyderabad real-estate sales partner working with Prestige Group, Godrej Properties, Brigade Group, Vaishnaoi Group and Sreenivasa Constructions.",
  "We help buyers compare projects in Rajendra Nagar, Kokapet, Mamidipally, Kollur and Kukatpally, and stay with them from the first call to the keys.",
];

/** Real numbers only (SPEC 4.5). The stats block hides while this is empty. */
export const stats: Stat[] = [];

export const homeTypes = {
  apartments: atmosphere("type-apartments.webp", "Modern apartment building with timber balconies"),
  villas: atmosphere("type-villas.webp", "White villa beside a swimming pool"),
};

export const whyDhaarvi: { quote?: { text: string; attribution: string }; reasons: { title: string; text: string }[] } = {
  // quote: a real line from the founder, once supplied.
  reasons: [
    { title: "Curated selection", text: "Projects from the developers we work with, matched to your brief rather than every listing in the city." },
    { title: "Personal guidance", text: "One person to talk to, by phone or WhatsApp, from the first call onwards." },
    { title: "Location insight", text: "We focus on five Hyderabad areas, so we can talk you through each one." },
    { title: "Transparency", text: "RERA numbers shown where a project has them, and straight answers on price and possession." },
    { title: "End-to-end support", text: "Help with site visits, booking and the developer’s paperwork through to handover." },
  ],
};

export const process = [
  { title: "Understand", text: "We start with your budget, preferred areas, size and timeline." },
  { title: "Discover", text: "We shortlist projects that fit and share the developer’s details." },
  { title: "Evaluate", text: "We arrange site visits and compare the options with you." },
  { title: "Own", text: "We help you through booking and paperwork with the developer." },
];

export const enquiryImage = atmosphere("enquiry-interior.webp", "Calm living room with leather lounge chairs");
