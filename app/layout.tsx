import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { SmoothScroll } from "@/components/motion";
import { Footer } from "@/components/layout/Footer";
import { Header, HeaderSpacer } from "@/components/layout/Header";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { Analytics } from "@/components/analytics/Analytics";
import { ALLOW_INDEXING, SITE_URL } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

// Variable font: covers the 300–600 range from the spec.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Dhaarvi Realty", template: "%s · Dhaarvi Realty" },
  description: "Dhaarvi Realty: authorised sales partner for leading developers.",
  // Pre-launch: keep search engines out until NEXT_PUBLIC_ALLOW_INDEXING=true.
  ...(ALLOW_INDEXING ? {} : { robots: { index: false, follow: false } }),
  icons: {
    icon: [{ url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/brand/apple-touch-icon.png" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-intro is set before hydration by the intro loader script.
    <html lang="en" suppressHydrationWarning className={`${cormorant.variable} ${inter.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col bg-linen font-body text-espresso">
        <SmoothScroll />
        <Header />
        <HeaderSpacer />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
        <Analytics />
      </body>
    </html>
  );
}
