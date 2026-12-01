import Image from "next/image";

// Runs before first paint: marks <html data-intro> on the first visit of a
// session (and never with reduced motion). The loader itself is pure CSS
// (globals.css) so it doesn't wait for hydration and is gone within 1.2s.
const decide = `try{var k="dhaarvi-intro";if(!sessionStorage.getItem(k)&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","");sessionStorage.setItem(k,"1")}}catch(e){}`;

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
            loading="eager"
          />
          <span className="intro-line block h-px w-32 bg-gold-light" />
        </div>
      </div>
    </>
  );
}

/** Hero animations wait for the loader when it is showing. */
export const INTRO_DELAY = 0.9;
