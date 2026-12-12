/**
 * Date shown on /privacy and /terms. CLIENT REVIEW REQUIRED BEFORE LAUNCH:
 * both pages are plain-English drafts written from what the site does; the
 * client (ideally with their adviser) must confirm them and update this date.
 */
export const LEGAL_UPDATED = "9 December 2026";

/** /privacy only: the analytics disclosure was added on this date. */
export const PRIVACY_UPDATED = "12 December 2026";

/** Google's official Google Analytics opt-out browser add-on. */
export const GA_OPT_OUT_URL = "https://tools.google.com/dlpage/gaoptout";

/** /privacy "Cookies and analytics": plain-language Google Analytics disclosure (lib/analytics.test.ts checks it). */
export const ANALYTICS_DISCLOSURE = {
  what: "We use Google Analytics 4, a Google service, to understand how the site is used: which pages are visited, how visitors found us, what kind of device and browser they use, and roughly where they are (city or country). It helps us see which projects and pages are useful.",
  cookies:
    "Google Analytics stores small files called cookies in your browser (named _ga and _ga_ followed by letters) so it can tell a new visit from a returning one. They don't contain your name, phone number or email. We don't use advertising cookies.",
  events:
    "We also count a few actions: clicks on the WhatsApp, call and Instagram links, searches and property filters, and enquiry forms sent successfully. Each record says only which button, page or filter was used and which project it was about. It never includes your name, phone number, email or message, and search text that looks like a phone number or email address isn't recorded.",
  optOut:
    "You can opt out of Google Analytics on every website by installing Google's opt-out add-on for your browser. You can also block or delete cookies in your browser settings, or browse in a private window. The site works the same either way.",
  optOutLink: "Google Analytics opt-out add-on",
} as const;
