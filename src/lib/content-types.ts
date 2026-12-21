import type { Sermon, ServiceTime } from "@/types";
import type { SeriesInfo } from "@/data/sermons";
import type { DatedEvent, RegularEvent } from "@/data/events";
import type { Announcement } from "@/data/announcements";

export interface SiteAddress {
  street: string;
  area: string;
  city: string;
  country: string;
}

export interface LiveSettings {
  youtubeUrl: string;
  facebookUrl: string;
  youtubeEmbedUrl: string;
  facebookEmbedUrl: string;
  forceLive: boolean;
}

export interface AnnouncementSettings {
  id: string;
  text: string;
  href: string;
  linkLabel: string;
}

export interface GivingDetails {
  configured: boolean;
  bankName: string;
  accountName: string;
  accountNumber: string;
  referenceNote: string;
}

export interface SiteSettings {
  services: ServiceTime[];
  live: LiveSettings;
  announcement: AnnouncementSettings;
  whatsapp: { url: string };
  address: SiteAddress;
}

/** The complete editable content of the site (persisted by the admin CMS). */
export interface SiteContent {
  sermons: Sermon[];
  series: SeriesInfo[];
  events: {
    dated: DatedEvent[];
    regular: RegularEvent[];
  };
  announcements: Announcement[];
  giving: GivingDetails;
  settings: SiteSettings;
}
