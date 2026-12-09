import { describe, expect, it } from "vitest";
import { imageSizes } from "@/content/image-sizes";
import { readImageSizes } from "../scripts/image-sizes.mjs";

describe("content/image-sizes.ts", () => {
  it("matches the files in public/projects (run node scripts/image-sizes.mjs)", async () => {
    const actual = await readImageSizes();
    expect(Object.fromEntries(Object.entries(imageSizes).map(([k, v]) => [k, [...v]]))).toEqual(actual);
  });
});
