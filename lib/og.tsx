import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { readTokens } from "./tokens";

/** Shared pieces for the generated Open Graph images (app/opengraph-image.tsx and per-property). */

export const OG_SIZE = { width: 1200, height: 630 };
export const TAGLINE = "BUILDING TRUST • CREATING LANDMARKS";

// Colours straight from styles/tokens.css (no hex copied into code).
const token = Object.fromEntries(readTokens().map((t) => [t.name, t.value]));
export const C = {
  olive: token["olive"],
  oliveDeep: token["olive-deep"],
  champagne: token["champagne"],
  linen: token["linen"],
  sand: token["sand"],
};

const png = (b64: string) => `data:image/png;base64,${b64}`;

// Literal paths so build tracing includes only these files.
export async function ogAssets() {
  const [display, displayItalic, body, logo, emblem] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/CormorantGaramond-Medium.woff")),
    readFile(join(process.cwd(), "assets/fonts/CormorantGaramond-MediumItalic.woff")),
    readFile(join(process.cwd(), "assets/fonts/Inter-Medium.woff")),
    readFile(join(process.cwd(), "public/brand/logo-light.png"), "base64"),
    readFile(join(process.cwd(), "public/brand/emblem-light.png"), "base64"),
  ]);
  return {
    logo: png(logo),
    emblem: png(emblem),
    fonts: [
      { name: "Cormorant", data: display, style: "normal" as const, weight: 500 as const },
      { name: "Cormorant", data: displayItalic, style: "italic" as const, weight: 500 as const },
      { name: "Inter", data: body, style: "normal" as const, weight: 500 as const },
    ],
  };
}

/** Olive field with the champagne inset frame and a faint emblem watermark, like the hero. */
export function OgFrame({ emblem, children }: { emblem: string; children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: C.olive,
        backgroundImage: `radial-gradient(circle at 0% 0%, ${C.oliveDeep} 0%, ${C.olive} 65%)`,
        fontFamily: "Inter",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
      <img
        src={emblem}
        alt=""
        width={760}
        height={572}
        style={{ position: "absolute", right: -150, bottom: -170, opacity: 0.07 }}
      />
      <div style={{ position: "absolute", top: 28, left: 28, right: 28, bottom: 28, border: `1px solid ${C.champagne}`, opacity: 0.5, display: "flex" }} />
      {children}
    </div>
  );
}
