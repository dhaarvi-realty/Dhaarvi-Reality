import { SiteShell } from "@/components/layout/SiteShell";
import { IntroScript } from "@/components/layout/IntroScript";

/**
 * Every public page. /launching sits outside this group, without the chrome
 * and without the intro script (the launch gate serves it at "/").
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <IntroScript />
      <SiteShell>{children}</SiteShell>
    </>
  );
}
