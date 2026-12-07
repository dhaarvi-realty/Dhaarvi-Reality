// Business contact details: the single source for every phone, WhatsApp and
// email link. Phone and WhatsApp are confirmed by the client; the rest stay
// placeholders until the client supplies them (SPEC section 8). Do not fill these with guesses.

export type SocialNetwork = "instagram" | "facebook" | "linkedin" | "youtube";

export type Settings = {
  phone: string;
  /** Digits only with country code, no + or spaces (used for wa.me links). */
  whatsapp: string;
  email: string;
  address: string;
  socials: { network: SocialNetwork; url: string }[];
};

export const PLACEHOLDER = "[PLACEHOLDER]";

export const settings: Settings = {
  phone: "+91 91603 04234",
  whatsapp: "919160304234",
  email: "[PLACEHOLDER] email",
  address: "[PLACEHOLDER] office address",
  // Networks to confirm with the client; trim any they don't use.
  socials: [
    { network: "instagram", url: "#" },
    { network: "facebook", url: "#" },
    { network: "linkedin", url: "#" },
    { network: "youtube", url: "#" },
  ],
};
