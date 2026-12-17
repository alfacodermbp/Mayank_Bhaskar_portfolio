import { links } from "@/lib/info";
import { published } from "@/lib/store";
import { destination } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  return Array.from(
    new Set([...Object.values(links), ...(await published()).map(destination)]),
  ).map((p) => ({
    url: (process.env.SITE_URL || "https://mayankbhaskar.cv") + p,
  }));
}
