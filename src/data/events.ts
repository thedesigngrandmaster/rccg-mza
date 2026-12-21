export type EventCategory =
  | "Special"
  | "Gathering"
  | "Prayer"
  | "Class"
  | "Outreach";

export interface DatedEvent {
  id: string;
  title: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  time: string;
  category: EventCategory;
  location: string;
  description: string;
  featured?: boolean;
}

export interface RegularEvent {
  name: string;
  cadence: string;
  description: string;
}

/** Default dated events, soonest first (editable in /adb). */
export const datedEvents: DatedEvent[] = [
  {
    id: "christmas-eve-carols",
    title: "Christmas Eve Carol Service",
    date: "2026-12-24",
    time: "6:00 pm – 7:15 pm",
    category: "Special",
    location: "Main Sanctuary",
    description:
      "An evening of carols, candlelight, and the Christmas story read aloud. All ages welcome — invite family and friends. Warm drinks served afterwards.",
    featured: true,
  },
  {
    id: "year-end-thanksgiving",
    title: "Year-End Thanksgiving Sunday",
    date: "2026-12-27",
    time: "9:00 am – 11:00 am",
    category: "Gathering",
    location: "Main Sanctuary",
    description:
      "We close the year the way we opened it: together, with grateful hearts. A family service with testimonies from across the church.",
  },
  {
    id: "prayer-fast-opening-night",
    title: "21 Days of Prayer & Fasting: Opening Night",
    date: "2027-01-02",
    time: "6:30 pm – 8:30 pm",
    category: "Prayer",
    location: "Main Sanctuary",
    description:
      "We begin the new year seeking God first. Join us for an evening of worship and guided prayer as we open three weeks of focused prayer.",
  },
  {
    id: "new-members-class",
    title: "New Members' Class",
    date: "2027-01-17",
    time: "11:30 am – 1:00 pm",
    category: "Class",
    location: "Annex Hall",
    description:
      "New to Mount Zion Assembly? Meet the pastors, hear our story, and find out how to belong. Lunch and childcare are provided.",
  },
  {
    id: "workers-meeting",
    title: "Workers Meeting & Training",
    date: "2027-01-24",
    time: "4:00 pm – 6:00 pm",
    category: "Gathering",
    location: "Main Sanctuary",
    description:
      "A time of prayer, planning, and encouragement for everyone who serves across our departments. New workers are always welcome.",
  },
];

/** Regular gatherings that repeat through the year. */
export const regularEvents: RegularEvent[] = [
  {
    name: "Workers Meeting",
    cadence: "Monthly",
    description:
      "A time of prayer, planning, and encouragement for everyone who serves across our departments.",
  },
  {
    name: "Youth Sunday",
    cadence: "Every 3rd Sunday",
    description:
      "Our youth lead worship and share the Word — a Sunday full of energy, honesty, and hope.",
  },
  {
    name: "Food-For-All Sunday",
    cadence: "Every 4th Sunday",
    description:
      "Bring a dish, share a table. After service we eat together as one family — everyone is welcome.",
  },
  {
    name: "Filmshow Sunday",
    cadence: "Every 5th Sunday",
    description:
      "A relaxed family Sunday with a film and refreshments that tells a story of faith in everyday life.",
  },
  {
    name: "Special Programs",
    cadence: "As scheduled",
    description:
      "Nights of worship, healing services, and outreach programs — announced in church and in our WhatsApp community.",
  },
  {
    name: "Conferences",
    cadence: "Seasonal",
    description:
      "Annual conventions, ministers' retreats, and regional RCCG conferences for every member.",
  },
  {
    name: "Thanksgiving",
    cadence: "First Sunday & special occasions",
    description:
      "We begin each month with gratitude — testimonies, giving thanks, and celebrating God's faithfulness.",
  },
];

export const eventCategories: EventCategory[] = [
  "Special",
  "Gathering",
  "Prayer",
  "Class",
  "Outreach",
];
