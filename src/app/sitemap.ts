import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";
import { getContent } from "@/lib/content";

// Built per request so new/removed sermons and pages appear immediately.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { sermons } = await getContent();
  const now = new Date();
  const staticRoutes = [
    { path: "", priority: 1, freq: "weekly" as const },
    { path: "/sermons", priority: 0.9, freq: "weekly" as const },
    { path: "/community", priority: 0.8, freq: "weekly" as const },
    { path: "/community/events", priority: 0.8, freq: "weekly" as const },
    {
      path: "/community/announcements",
      priority: 0.7,
      freq: "weekly" as const,
    },
    { path: "/community/books", priority: 0.7, freq: "monthly" as const },
    { path: "/visit", priority: 0.8, freq: "monthly" as const },
    { path: "/give", priority: 0.7, freq: "monthly" as const },
    { path: "/contact", priority: 0.7, freq: "monthly" as const },
  ].map((route) => ({
    url: `${siteConfig.url}${route.path}`,
    lastModified: now,
    changeFrequency: route.freq,
    priority: route.priority,
  }));

  const sermonRoutes = sermons.map((sermon) => ({
    url: `${siteConfig.url}/sermons/${sermon.slug}`,
    lastModified: new Date(`${sermon.date}T12:00:00`),
    changeFrequency: "yearly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...sermonRoutes];
}
