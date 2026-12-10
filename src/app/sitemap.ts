import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const { categories, rankings } = await getSitemapEntries();
  const entry = (fr: string, en: string, lastModified?: string, priority = 0.7) => [
    { url: `${base}/fr${fr}`, lastModified, priority, alternates: { languages: { fr: `${base}/fr${fr}`, en: `${base}/en${en}` } } },
    { url: `${base}/en${en}`, lastModified, priority, alternates: { languages: { fr: `${base}/fr${fr}`, en: `${base}/en${en}` } } },
  ];
  return [
    ...entry("", "", undefined, 1),
    ...categories.flatMap((c) => entry(`/c/${c.slug}`, `/c/${c.slug_en}`, c.updated_at, 0.8)),
    ...rankings.flatMap((r) => entry(`/r/${r.slug}`, `/r/${r.slug_en}`, r.updated_at, 0.9)),
  ];
}
