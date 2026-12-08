import { SiteShell } from "@/components/layout/SiteShell";

/** Every public page. /launching sits outside this group, without the chrome. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
