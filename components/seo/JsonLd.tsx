/** JSON's escape for "<": a backslash then u003c (built from char code 92 so the source can't lose the backslash). */
const ESCAPED_LT = `${String.fromCharCode(92)}u003c`;

/**
 * Renders schema.org JSON-LD. Every `<` is written as its JSON escape, so
 * content can never close the script tag; JSON parsers read it back as `<`.
 */
export function jsonLdText(data: object): string {
  return JSON.stringify(data).replace(/</g, ESCAPED_LT);
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />;
}
