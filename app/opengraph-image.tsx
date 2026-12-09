import { ImageResponse } from "next/og";
import { C, OG_SIZE, OgFrame, ogAssets } from "@/lib/og";

export const alt = "Dhaarvi Realty: Building trust, creating landmarks";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Default share image for every page: olive, logo (which carries the tagline), one line on what we do. */
export default async function Image() {
  const { logo, emblem, fonts } = await ogAssets();
  return new ImageResponse(
    (
      <OgFrame emblem={emblem}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", height: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
          <img src={logo} alt="" width={582} height={351} />
          <div style={{ marginTop: 30, fontSize: 20, letterSpacing: "0.28em", color: C.sand, display: "flex" }}>APARTMENTS AND VILLAS · HYDERABAD</div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts },
  );
}
