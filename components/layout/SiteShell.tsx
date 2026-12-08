import { Footer } from "./Footer";
import { Header, HeaderSpacer } from "./Header";
import { WhatsAppButton } from "./WhatsAppButton";

/** Header, main, footer and the floating WhatsApp button: every page except /launching. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <HeaderSpacer />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
