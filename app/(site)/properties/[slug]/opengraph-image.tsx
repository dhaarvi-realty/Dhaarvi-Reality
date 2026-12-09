import { ImageResponse } from "next/og";
import { properties, propertyBySlug } from "@/content/properties";
import { developerBySlug } from "@/content/developers";
import { areaBySlug } from "@/content/areas";
import { formatPrice, placeLine } from "@/lib/format";
import { C, OG_SIZE, OgFrame, TAGLINE, ogAssets } from "@/lib/og";

export const alt = "Project card from Dhaarvi Realty";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

/** Per-property share image: the branded project card at 1200×630. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = propertyBySlug(slug);
  const { logo, emblem, fonts } = await ogAssets();

  const developer = p && developerBySlug(p.developer)?.name;
  const area = p && areaBySlug(p.area)?.name;
  const words = (p?.name ?? "Dhaarvi Realty").split(" ");
  const last = words.length > 1 ? words.pop() : undefined;
  const facts = p ? [p.configuration, placeLine(p.locality, area), p.possession && `Possession ${p.possession}`].filter(Boolean).join("   ·   ") : TAGLINE;

  return new ImageResponse(
    (
      <OgFrame emblem={emblem}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "84px 96px" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 18, letterSpacing: "0.28em", color: C.champagne }}>
            <div style={{ width: 48, height: 1, backgroundColor: C.champagne, marginRight: 20, display: "flex" }} />
            {[developer, area].filter(Boolean).join(" · ").toUpperCase()}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", flexWrap: "wrap", fontFamily: "Cormorant", fontSize: 104, lineHeight: 1.02, color: C.linen, maxWidth: 900 }}>
              {words.join(" ")}
              {last && <span style={{ fontStyle: "italic", color: C.champagne, marginLeft: 24 }}>{last}</span>}
            </div>
            <div style={{ display: "flex", marginTop: 28, fontSize: 24, color: C.sand }}>{facts}</div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontSize: 16, letterSpacing: "0.28em", color: C.champagne }}>{formatPrice(p?.priceMin, p?.priceMax).toUpperCase()}</div>
            {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
            <img src={logo} alt="" width={166} height={100} />
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts },
  );
}
