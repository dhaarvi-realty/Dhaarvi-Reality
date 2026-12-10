import { ImageResponse } from "next/og";
import { coverOf, properties, propertyBySlug } from "@/content/properties";
import { developerBySlug } from "@/content/developers";
import { areaBySlug } from "@/content/areas";
import { formatPrice, placeLine } from "@/lib/format";
import { C, OG_SIZE, OgFrame, TAGLINE, asJpeg, coverDataUrl, ogAssets } from "@/lib/og";

export const alt = "Project image from Dhaarvi Realty";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

const KIND_LABEL = { render: "ARTIST’S IMPRESSION", representational: "REPRESENTATIONAL IMAGE" } as const;

export function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

/**
 * Per-project share image, 1200×630 JPEG: the project's cover photo (with its
 * "Artist's impression" / "Representational image" label, as on the site),
 * or the branded project card when it has no cover.
 */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = propertyBySlug(slug);
  const { logo, emblem, fonts } = await ogAssets();

  const cover = p && coverOf(p);
  if (cover) {
    const photo = await coverDataUrl(cover.src, cover.position);
    return asJpeg(
      new ImageResponse(
        (
          <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "Inter" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
            <img src={photo} alt="" width={OG_SIZE.width} height={OG_SIZE.height} style={{ position: "absolute", top: 0, left: 0 }} />
            {cover.imageKind && (
              <div
                style={{
                  position: "absolute",
                  left: 28,
                  bottom: 28,
                  display: "flex",
                  padding: "9px 14px",
                  borderRadius: 3,
                  backgroundColor: `${C.olive}cc`,
                  color: C.linen,
                  fontSize: 16,
                  letterSpacing: "0.16em",
                }}
              >
                {KIND_LABEL[cover.imageKind]}
              </div>
            )}
          </div>
        ),
        { ...size, fonts },
      ),
    );
  }

  const developer = p && developerBySlug(p.developer)?.name;
  const area = p && areaBySlug(p.area)?.name;
  const words = (p?.name ?? "Dhaarvi Realty").split(" ");
  const last = words.length > 1 ? words.pop() : undefined;
  const facts = p ? [p.configuration, placeLine(p.locality, area), p.possession && `Possession ${p.possession}`].filter(Boolean).join("   ·   ") : TAGLINE;

  return asJpeg(new ImageResponse(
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
  ));
}
