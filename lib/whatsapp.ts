import { settings } from "@/content/settings";

/**
 * wa.me link with a prefilled message. Without a number (not supplied yet)
 * wa.me/?text= opens WhatsApp's contact picker instead.
 */
export function whatsappHref(message = "Hello Dhaarvi Realty, I'd like to know more."): string {
  const text = encodeURIComponent(message);
  const number = settings.whatsapp.replace(/\D/g, "");
  return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function telHref(): string | undefined {
  const digits = settings.phone.replace(/[^\d+]/g, "");
  return digits.length >= 8 ? `tel:${digits}` : undefined;
}

export function mailHref(): string | undefined {
  return settings.email?.includes("@") ? `mailto:${settings.email}` : undefined;
}
