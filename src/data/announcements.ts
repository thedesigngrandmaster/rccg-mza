export const announcementCategories = [
  "Church-wide",
  "Events",
  "Programs",
  "Youth",
  "Thanksgiving",
] as const;

export type AnnouncementCategory = (typeof announcementCategories)[number];

export interface Announcement {
  id: string;
  /** ISO date, YYYY-MM-DD (date posted). */
  date: string;
  title: string;
  category: AnnouncementCategory;
  body: string;
  pinned?: boolean;
}

/** Default announcements, newest first (editable in /adb). */
export const announcements: Announcement[] = [
  {
    id: "carols-2026",
    date: "2026-12-14",
    title: "Christmas Eve Carol Service, 24 December",
    category: "Events",
    pinned: true,
    body: "Join us on Thursday, 24 December at 6:00 pm in the Main Sanctuary for an evening of carols, candlelight, and the Christmas story read aloud. Bring family, friends, and a neighbour — everyone is welcome. Warm drinks will be served after the service.",
  },
  {
    id: "prayer-fast-2027",
    date: "2026-12-14",
    title: "21 Days of Prayer & Fasting begins 2 January",
    category: "Church-wide",
    body: "We will open the new year on Saturday, 2 January at 6:30 pm with an evening of worship and guided prayer. Daily prayer points will be shared in our WhatsApp community throughout the 21 days.",
  },
  {
    id: "year-end-thanksgiving",
    date: "2026-12-07",
    title: "Year-End Thanksgiving Sunday, 27 December",
    category: "Thanksgiving",
    body: "Our final Sunday of the year is a family thanksgiving service at 9:00 am. If God has been faithful to you this year, come and share your testimony — let us give thanks together.",
  },
  {
    id: "kingdom-life-series",
    date: "2026-12-01",
    title: "New series in January: Kingdom Life",
    category: "Programs",
    body: "Starting Sunday, 10 January 2027, we begin a new teaching series on what it means to live the Kingdom Life — at home, at work, and in our city. Invite someone to come along.",
  },
  {
    id: "workers-meeting-jan",
    date: "2026-12-01",
    title: "Workers Meeting & Training, 24 January",
    category: "Church-wide",
    body: "All department members and anyone interested in serving are invited to our first Workers Meeting of the year on Sunday, 24 January at 4:00 pm in the Main Sanctuary.",
  },
];
