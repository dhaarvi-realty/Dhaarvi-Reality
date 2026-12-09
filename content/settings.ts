// Business contact details: the single source for every phone, WhatsApp and
// email link. Optional fields stay unset until the client confirms them, and
// everything that reads them hides itself meanwhile. Never fill with guesses.

export type SocialNetwork = "instagram" | "facebook" | "linkedin" | "youtube";

export type Settings = {
  phone: string;
  /** Digits only with country code, no + or spaces (used for wa.me links). */
  whatsapp: string;
  city: string;
  email?: string;
  /** Office address. Shows the office block and map on /contact once set. */
  address?: string;
  /** Telangana RERA real-estate agent registration number. Shown in the footer once set. */
  agentRera?: string;
  socials: { network: SocialNetwork; url: string }[];
};

export const settings: Settings = {
  phone: "+91 91603 04234",
  whatsapp: "919160304234",
  city: "Hyderabad",
  socials: [],
};
