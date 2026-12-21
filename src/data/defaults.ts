/**
 * Default content for the site — used on first boot and as the merge base
 * for the admin store (`.data/content.json`, written from /adb).
 * Every value here can be edited from the admin dashboard.
 */
import type { Sermon, ServiceTime } from "@/types";
import type { Announcement } from "./announcements";
import type { DatedEvent, RegularEvent } from "./events";
import type { SeriesInfo } from "./sermons";
import type { SiteContent } from "@/lib/content-types";
import { siteConfig } from "./site";
import { sermons, seriesCatalog } from "./sermons";
import { datedEvents, regularEvents } from "./events";
import { announcements } from "./announcements";
import { givingDefaults } from "./give";

export const defaultContent = (): SiteContent => ({
  sermons,
  series: seriesCatalog,
  events: {
    dated: datedEvents,
    regular: regularEvents,
  },
  announcements,
  giving: { ...givingDefaults },
  settings: {
    services: siteConfig.services.map((s) => ({ ...s })) as ServiceTime[],
    live: { ...siteConfig.liveStream },
    announcement: { ...siteConfig.announcement },
    whatsapp: { url: siteConfig.whatsapp.url },
    address: {
      street: siteConfig.address.street,
      area: siteConfig.address.area,
      city: siteConfig.address.city,
      country: siteConfig.address.country,
    },
  },
});

export type { Sermon, Announcement, DatedEvent, RegularEvent, SeriesInfo };
