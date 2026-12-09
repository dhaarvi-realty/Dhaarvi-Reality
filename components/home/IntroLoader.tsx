import Image from "next/image";

// Runs before first paint: marks <html data-intro> on the first visit of a
// session (never with reduced motion, never for crawlers). The loader is a pure
// CSS overlay (globals.css): the page, hero image included, renders underneath
// from the first frame, so it never delays LCP; it is gone by 0.6s.
const decide = `try{var k="dhaarvi-intro",n=navigator;if(!sessionStorage.getItem(k)&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!n.webdriver&&!/bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(n.userAgent)){document.documentElement.setAttribute("data-intro","");sessionStorage.setItem(k,"1")}}catch(e){}`;

export function IntroLoader() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: decide }} />
      <div aria-hidden className="intro-loader fixed inset-0 z-[100] hidden place-items-center bg-olive">
        <div className="flex flex-col items-center gap-6">
          <Image
            src="/brand/emblem-light.png"
            alt=""
            width={566}
            height={426}
            className="intro-emblem h-auto w-32 md:w-40"
            sizes="160px"
            loading="eager"
            // Low priority: the hero image (LCP) loads first; on a slow connection
            // the loader shows just its gold line.
            fetchPriority="low"
          />
          <span className="intro-line block h-px w-32 bg-gold-light" />
        </div>
      </div>
    </>
  );
}

/** Hero entrances start as the loader begins to fade (globals.css). */
export const INTRO_DELAY = 0.35;
