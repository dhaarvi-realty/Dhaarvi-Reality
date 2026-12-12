import type { Area, Developer, Property, PropertyType } from "./types";
import { categoryPath } from "./category";
import { PROPERTY_TYPES } from "./format";
import { properties as allProperties } from "@/content/properties";
import { developers as allDevelopers } from "@/content/developers";
import { areas as allAreas } from "@/content/areas";

// Free-text search over projects, developers and areas. Runs in the browser
// (homepage search bar, quick search, /properties) and in tests, so it stays
// small and pure. Area aliases ("KPHB", "Airport") live in content/areas.ts.

/** Lowercase, no accents, punctuation turned into spaces, single-spaced. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** normalize() with the spaces removed, so "rajendranagar" meets "Rajendra Nagar". */
export const compact = (text: string) => normalize(text).replace(/ /g, "");

/** Extra words people type for each property type ("open plot", "venture", "showroom"). */
export const TYPE_WORDS: Record<PropertyType, string> = {
  Apartment: "apartment apartments flat flats",
  Villa: "villa villas",
  Plot: "plot plots open plot land lands venture ventures layout layouts",
  Commercial: "commercial office offices shop shops showroom showrooms warehouse warehouses",
};
/** Words that find rent listings ("office for rent", "lease"). */
export const RENT_WORDS = "rent rental rentals lease leasing tolet";

type Field = { words: string[]; joined: string };
const field = (text: string): Field => ({ words: normalize(text).split(" ").filter(Boolean), joined: compact(text) });

/** How strongly a token matching each field counts (SPEC ranking: name, then developer/area, then locality/alias). */
const WEIGHT = { name: 30, developer: 20, area: 20, locality: 10, alias: 10, type: 10, bhk: 10 } as const;
type FieldName = keyof typeof WEIGHT;

export type SearchDoc = {
  property: Property;
  fields: Record<Exclude<FieldName, "bhk">, Field[]>;
};

export type SearchIndex = {
  docs: SearchDoc[];
  developers: Developer[];
  areas: Area[];
};

export function buildIndex(properties: Property[], developers: Developer[], areas: Area[]): SearchIndex {
  const docs = properties.map((p) => {
    const dev = developers.find((d) => d.slug === p.developer);
    const area = areas.find((a) => a.slug === p.area);
    const types = [p.type, ...(p.alsoTypes ?? [])];
    return {
      property: p,
      fields: {
        name: [field(p.name), ...(p.aliases ?? []).map(field)],
        developer: dev ? [field(dev.name)] : [],
        area: area ? [field(area.name)] : [],
        locality: [field(p.locality)],
        alias: (area?.aliases ?? []).map(field),
        type: [...types.map((t) => field(TYPE_WORDS[t])), ...(p.listing === "rent" ? [field(RENT_WORDS)] : [])],
      },
    };
  });
  return { docs, developers, areas };
}

/** The site's own data. */
export const searchIndex = buildIndex(allProperties, allDevelopers, allAreas);

/** Filler words dropped from queries: "office for rent", "villas in Kokapet". */
const FILLER = new Set(["bhk", "for", "in"]);

/**
 * Pulls "3 bhk", "3bhk", "3.5 BHK" out of the query; the rest is matched as words.
 * A lone "bhk" is dropped (every project is measured in BHK), as are "for" and "in".
 */
export function parseQuery(query: string): { tokens: string[]; bhk: number[]; text: string } {
  const bhk: number[] = [];
  const rest = query.toLowerCase().replace(/(\d+(?:\.\d+)?)\s*-?\s*bhk\b/g, (_, n: string) => {
    bhk.push(Number(n));
    return " ";
  });
  const tokens = normalize(rest)
    .split(" ")
    .filter((t) => t && !FILLER.has(t));
  return { tokens, bhk, text: normalize(rest) };
}

/** A token matches a field when it starts one of its words, or (3+ letters) appears in it with spaces removed. */
function tokenHits(token: string, f: Field): boolean {
  if (f.words.some((w) => w.startsWith(token))) return true;
  return token.length >= 3 && f.joined.includes(token);
}

function tokenScore(token: string, doc: SearchDoc): number {
  let best = 0;
  for (const name of Object.keys(doc.fields) as (keyof SearchDoc["fields"])[]) {
    if (doc.fields[name].some((f) => tokenHits(token, f))) best = Math.max(best, WEIGHT[name]);
  }
  // A bare number can mean a BHK ("3", "4").
  if (/^\d+$/.test(token) && doc.property.bhk.includes(Number(token))) best = Math.max(best, WEIGHT.bhk);
  return best;
}

/** Bonus for the whole query matching the project name: exact, prefix ("the" ignored), or every word. */
function nameBonus(text: string, doc: SearchDoc): number {
  const q = text.replace(/ /g, "");
  if (!q) return 0;
  const name = doc.fields.name[0].joined;
  const bare = name.replace(/^the/, "");
  if (name === q || bare === q) return 100;
  if (name.startsWith(q) || bare.startsWith(q)) return 60;
  return 0;
}

export type Scored = { property: Property; score: number };

/**
 * Projects matching every word of the query (each word may hit a different
 * field: "godrej kokapet"), best first. Ties keep the site's order.
 * An empty query returns every project with score 0.
 */
export function searchProperties(query: string, index: SearchIndex = searchIndex): Scored[] {
  const { tokens, bhk, text } = parseQuery(query);
  const results: Scored[] = [];
  for (const doc of index.docs) {
    if (bhk.length && !bhk.some((b) => doc.property.bhk.includes(b))) continue;
    let score = 0;
    let all = true;
    for (const t of tokens) {
      const s = tokenScore(t, doc);
      if (!s) {
        all = false;
        break;
      }
      score += s;
    }
    if (!all) continue;
    results.push({ property: doc.property, score: score + nameBonus(text, doc) });
  }
  return results.sort((a, b) => b.score - a.score || a.property.order - b.property.order);
}

export type SuggestionKind = "project" | "developer" | "area" | "type" | "bhk";

export type Suggestion = {
  kind: SuggestionKind;
  /** Project / developer / area slug, type value, or BHK number. */
  slug: string;
  label: string;
  detail: string;
  href: string;
  score: number;
};

const countLabel = (n: number) => (n === 1 ? "1 project" : `${n} projects`);

/** Every word of the query appears in one of these fields. */
function allTokensIn(tokens: string[], fields: Field[]): boolean {
  return tokens.length > 0 && tokens.every((t) => fields.some((f) => tokenHits(t, f)));
}

/**
 * Suggestions for the search box: projects, developers, areas, and the type
 * or BHK the query names, ranked like searchProperties.
 */
export function suggest(query: string, index: SearchIndex = searchIndex, limit = 8): Suggestion[] {
  const { tokens, bhk } = parseQuery(query);
  if (!tokens.length && !bhk.length) return [];
  const out: Suggestion[] = [];
  const count = (pred: (p: Property) => boolean) => index.docs.filter((d) => pred(d.property)).length;

  if (!bhk.length) {
    for (const d of index.developers) {
      const n = count((p) => p.developer === d.slug);
      if (n && allTokensIn(tokens, [field(d.name)]))
        out.push({ kind: "developer", slug: d.slug, label: d.name, detail: `Developer · ${countLabel(n)}`, href: `/properties?developer=${d.slug}`, score: 70 });
    }
    for (const a of index.areas) {
      const n = count((p) => p.area === a.slug);
      if (!n) continue;
      if (allTokensIn(tokens, [field(a.name)])) {
        out.push({ kind: "area", slug: a.slug, label: a.name, detail: `Area · ${countLabel(n)}`, href: `/properties?area=${a.slug}`, score: 70 });
      } else {
        const alias = a.aliases.find((al) => allTokensIn(tokens, [field(al)]));
        if (alias)
          out.push({ kind: "area", slug: a.slug, label: a.name, detail: `Includes ${alias} · ${countLabel(n)}`, href: `/properties?area=${a.slug}`, score: 45 });
      }
    }
    for (const t of PROPERTY_TYPES) {
      const n = count((p) => p.type === t.type || !!p.alsoTypes?.includes(t.type));
      if (n && allTokensIn(tokens, [field(TYPE_WORDS[t.type])]))
        out.push({ kind: "type", slug: t.value, label: t.label, detail: countLabel(n), href: categoryPath(t.value) ?? `/properties?type=${t.value}`, score: 65 });
    }
    const rentals = count((p) => p.listing === "rent");
    if (rentals && allTokensIn(tokens, [field(RENT_WORDS)]))
      out.push({ kind: "type", slug: "rent", label: "For rent", detail: countLabel(rentals), href: "/properties?deal=rent", score: 65 });
  } else if (!tokens.length && bhk.length === 1) {
    const b = bhk[0];
    const n = count((p) => p.bhk.includes(b));
    if (n) out.push({ kind: "bhk", slug: String(b), label: `${b} BHK homes`, detail: countLabel(n), href: `/properties?beds=${b}`, score: 65 });
  }

  for (const { property: p, score } of searchProperties(query, index)) {
    const dev = index.developers.find((d) => d.slug === p.developer)?.name;
    const area = index.areas.find((a) => a.slug === p.area)?.name;
    // Name matches lead; projects found through developer/area/locality follow the entity suggestions.
    const rank = score >= 60 || (tokens.length > 0 && allTokensIn(tokens, [field(p.name)])) ? 80 + Math.min(score, 100) / 10 : 40 + score / 100;
    out.push({
      kind: "project",
      slug: p.slug,
      label: p.name,
      detail: [dev, [p.locality, area].filter(Boolean).join(", ")].filter(Boolean).join(" · "),
      href: `/properties/${p.slug}`,
      score: rank,
    });
  }

  return out
    .map((s, i) => ({ s, i }))
    .sort((a, b) => b.s.score - a.s.score || a.i - b.i)
    .slice(0, limit)
    .map(({ s }) => s);
}

/**
 * Query text that is safe to send to analytics: trimmed, capped, and dropped
 * entirely if it looks like a phone number or email address.
 */
export function analyticsQuery(query: string): string | undefined {
  const q = query.trim().slice(0, 80);
  if (!q || /@/.test(q) || /\d[\d\s-]{6,}\d/.test(q)) return undefined;
  return q.toLowerCase();
}
