import { OG_SIZE } from "@/lib/og";
import { categoryOgImage } from "@/lib/og-category";

export const alt = "Commercial spaces for rent in Hyderabad: a building front drawing";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return categoryOgImage("commercial");
}
