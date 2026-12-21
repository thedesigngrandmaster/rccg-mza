import type { Sermon, ServiceTime } from "@/types";
import type { SeriesInfo } from "@/data/sermons";
import type { DatedEvent, RegularEvent } from "@/data/events";
import type { Announcement } from "@/data/announcements";
import type { LiveLink } from "./live-platforms";

export interface SiteAddress {
  street: string;
  area: string;
  city: string;
  country: string;
}

export interface LiveSettings {
  /** Live links, each tagged with its platform (YouTube, Facebook, Mixlr). */
  links: LiveLink[];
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

/** A monthly youth-community reading-list book. */
export interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
  /** 1 = January … 12 = December */
  month: number;
  description: string;
  /** Optional uploaded cover image (path or URL). */
  coverImage?: string;
  /** Downloadable file (uploaded via /uploads or a static /books path). */
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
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
  books: Book[];
  giving: GivingDetails;
  settings: SiteSettings;
}
