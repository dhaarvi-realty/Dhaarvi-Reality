import { readFileSync } from "node:fs";
import path from "node:path";

export type Token = { name: string; value: string; note?: string };

/**
 * Reads styles/tokens.css at build time so the swatch page shows the real
 * values without copying any of them into code.
 */
export function readTokens(): Token[] {
  const css = readFileSync(path.join(process.cwd(), "styles/tokens.css"), "utf8");
  const re = /--([\w-]+):\s*([^;]+);[ \t]*(?:\/\*\s*(.*?)\s*\*\/)?/g;
  return Array.from(css.matchAll(re), ([, name, value, note]) => ({
    name,
    value: value.trim(),
    note: note || undefined,
  }));
}
