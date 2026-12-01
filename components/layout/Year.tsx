import { cacheLife } from "next/cache";

// Cache Components forbids reading the current time while prerendering, so
// the year is a cached server value refreshed daily.
export async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
