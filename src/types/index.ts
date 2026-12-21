export interface Speaker {
  name: string;
  role: string;
}

export interface Sermon {
  slug: string;
  title: string;
  speaker: Speaker;
  series: string;
  topic: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  durationMinutes: number;
  scripture: string;
  description: string;
  /**
   * Media: provide a self-hosted MP4 (`videoSrc`) and/or external links
   * (`youtubeUrl`, `facebookUrl`). The player prefers `videoSrc`, then a
   * YouTube embed, then a Facebook video embed.
   */
  videoSrc?: string;
  youtubeUrl?: string;
  facebookUrl?: string;
  /**
   * Optional admin-uploaded cover image (path or URL). When absent, the
   * built-in editorial "Medium-format" cover is generated from the sermon's
   * title, preacher, reading time and description.
   */
  coverImage?: string;
  featured?: boolean;
}

export interface ServiceTime {
  day: string;
  name: string;
  time: string;
  /** Local Lagos time (WAT, UTC+1), 24h "HH:MM" — used for the live indicator. */
  startLocal: string;
  endLocal: string;
  /** 0 = Sunday … 6 = Saturday */
  weekday: number;
  note: string;
}
