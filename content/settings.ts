// Business contact details. Every value is a placeholder until the client
// supplies the real one (SPEC section 8). Do not fill these with guesses.

export type SocialNetwork = "instagram" | "facebook" | "linkedin" | "youtube";

export type Settings = {
  phone: string;
  /** Digits only with country code, e.g. 9198xxxxxxxx. Empty until supplied. */
  whatsapp: string;
  email: string;
  address: string;
  socials: { network: SocialNetwork; url: string }[];
};

export const PLACEHOLDER = "[PLACEHOLDER]";

export const settings: Settings = {
  phone: "[PLACEHOLDER] phone",
  whatsapp: "",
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
