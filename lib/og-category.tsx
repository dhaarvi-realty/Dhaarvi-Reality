import { ImageResponse } from "next/og";
import { CATEGORY_PAGES } from "@/lib/category";
import { drawingSvg } from "@/lib/category-drawing";
import { C, OG_SIZE, OgFrame, TAGLINE, ogAssets } from "@/lib/og";

/**
 * Share image of /plots and /commercial: the category's line drawing (the
 * same strokes as the illustrated hero) in a champagne frame, beside the
 * page's two-line heading.
 */
export async function categoryOgImage(kind: "plot" | "commercial"): Promise<ImageResponse> {
  const { logo, emblem, fonts } = await ogAssets();
  const page = CATEGORY_PAGES[kind];
  const art = `data:image/svg+xml;base64,${Buffer.from(drawingSvg(kind, C.champagne)).toString("base64")}`;
  return new ImageResponse(
    (
      <OgFrame emblem={emblem}>
        <div style={{ display: "flex", alignItems: "center", width: "100%", height: "100%", padding: "0 96px", gap: 72 }}>
          <div style={{ display: "flex", padding: 28, border: `1px solid ${C.champagne}55` }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
            <img src={art} alt="" width={380} height={380} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", fontSize: 18, letterSpacing: "0.28em", color: C.champagne }}>
              <div style={{ width: 48, height: 1, backgroundColor: C.champagne, marginRight: 20, display: "flex" }} />
              {`${page.eyebrow} · Hyderabad`.toUpperCase()}
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginTop: 28, fontFamily: "Cormorant", fontSize: 76, lineHeight: 1.04, color: C.linen }}>
              <span>{page.title[0]}</span>
              <span style={{ fontStyle: "italic", color: C.champagne }}>{page.title[1]}</span>
            </div>
            <div style={{ display: "flex", marginTop: 40 }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
              <img src={logo} alt={TAGLINE} width={166} height={100} />
            </div>
          </div>
        </div>
      </OgFrame>
    ),
    { ...OG_SIZE, fonts },
  );
}
