import type { ServiceTime } from "@/types";

export const siteConfig = {
  name: "Mount Zion Assembly",
  shortName: "MZA",
  church: "The Redeemed Christian Church of God",
  legalName: "Mount Zion Assembly — The Redeemed Christian Church of God",
  motto: "Living the Kingdom Life",
  tagline: "A parish of The Redeemed Christian Church of God in Surulere, Lagos.",
  description:
    "Watch the latest sermon from Mount Zion Assembly (RCCG), find service times, explore our community, and give. Living the Kingdom Life in Surulere, Lagos.",
  url: "https://mountzionassembly.example.org",

  address: {
    street: "38 Ehi Street",
    area: "Ijeshatedo, Surulere",
    city: "Lagos 101282",
    country: "Nigeria",
  },

  /** Public contact is via WhatsApp only — no email address is displayed. */
  whatsapp: {
    url: "https://chat.whatsapp.com/HoBcOfxJT3J9ta2bHs79rl",
    label: "Join our WhatsApp community",
  },

  services: [
    {
      day: "Sunday",
      name: "Sunday Worship",
      time: "9:00am – 11:00am",
      startLocal: "09:00",
      endLocal: "11:00",
      weekday: 0,
      note: "Worship, the Word, and fellowship",
    },
    {
      day: "Tuesday",
      name: "Digging Deep & Faith Clinic",
      time: "6:30pm – 8:00pm",
      startLocal: "18:30",
      endLocal: "20:00",
      weekday: 2,
      note: "Bible teaching and prayer",
    },
  ] satisfies ServiceTime[],

  liveStream: {
    /**
     * Live links, each tagged with its platform: "youtube" | "facebook" |
     * "mixlr". Edited in /adb → Site & Live, where each link is checked
     * against the platform selected before it can be added.
     */
    links: [
      {
        id: "youtube-live",
        platform: "youtube",
        url: "https://www.youtube.com/@MountZionAssemblyRCCG/streams",
      },
      {
        id: "facebook-live",
        platform: "facebook",
        url: "https://www.facebook.com/MountZionAssemblyRCCG/live",
      },
      {
        id: "mixlr-live",
        platform: "mixlr",
        url: "https://mixlr.com/mount-zion-assembly",
      },
    ],
    forceLive: false,
  },

  /** Homepage announcement bar defaults (edited in /adb → Site & Live). */
  announcement: {
    id: "carols-2026",
    text: "Christmas Eve Carol Service, Thursday 24 December, 6:00 pm",
    href: "/community/events#christmas-eve-carols",
    linkLabel: "Details",
  },

  /** Desktop top navigation. Mobile uses the bottom tab bar. */
  nav: [
    { href: "/sermons", label: "Sermons" },
    { href: "/community", label: "Community" },
    { href: "/visit", label: "Visit" },
    { href: "/contact", label: "Contact" },
  ],

  /** Mobile bottom tab bar — four destinations only. */
  tabs: [
    { href: "/", label: "Home" },
    { href: "/sermons", label: "Sermons" },
    { href: "/community", label: "Community" },
    { href: "/give", label: "Give" },
  ],
} as const;
