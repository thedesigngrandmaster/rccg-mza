import type { Sermon } from "@/types";

const SAMPLE_VIDEO = "/media/sermon-sample.mp4";

const PASTOR_DESTINY = { name: "Pastor Adeoye Destiny", role: "Lead Pastor" };
const PASTOR_NGOZI = { name: "Pastor Ngozi Amanze", role: "Associate Pastor" };

export interface SeriesInfo {
  name: string;
  /** ISO date the series begins (may be in the future). */
  startDate: string;
  description: string;
}

/**
 * Series are defined separately from sermons so a filter chip can exist even
 * before the first message of a series has been published ("starts later").
 */
export const seriesCatalog: SeriesInfo[] = [
  {
    name: "Kingdom Life",
    startDate: "2027-01-10",
    description:
      "Our next series — a closer look at what it means to live the Kingdom Life every day. Begins Sunday, 10 January 2027.",
  },
  {
    name: "Rooted",
    startDate: "2026-11-15",
    description:
      "Five messages on a steady life: grace, growth, prayer, community, and the Word.",
  },
  {
    name: "The Unseen Kingdom",
    startDate: "2026-10-04",
    description:
      "Four messages on the kingdom that grows unseen: small beginnings, gentleness, faithfulness, and a table with room for everyone.",
  },
  {
    name: "Letters to the City",
    startDate: "2026-08-09",
    description:
      "Three messages from the letters of Paul and John for ordinary, busy days.",
  },
  {
    name: "Foundations",
    startDate: "2026-05-31",
    description:
      "Two messages on knowing God and learning to be still before Him.",
  },
];

/**
 * Default (seed) sermon catalogue, newest first. Live content is served from
 * the admin store (`.data/content.json`) — edit sermons in /adb.
 */
export const sermons: Sermon[] = [
  {
    slug: "rooted-in-grace",
    title: "Rooted in Grace",
    speaker: PASTOR_DESTINY,
    series: "Rooted",
    topic: "Grace",
    date: "2026-12-13",
    durationMinutes: 38,
    scripture: "Colossians 2:6–7",
    description:
      "Before anything is asked of us, we are held. In the closing message of Rooted, we look at what it means to receive grace as soil rather than reward — the steady ground where a lasting life grows.",
    videoSrc: SAMPLE_VIDEO,
    featured: true,
  },
  {
    slug: "the-slow-work-of-growth",
    title: "The Slow Work of Growth",
    speaker: PASTOR_NGOZI,
    series: "Rooted",
    topic: "Discipleship",
    date: "2026-12-06",
    durationMinutes: 34,
    scripture: "Mark 4:26–29",
    description:
      "Growth rarely announces itself. Jesus describes the kingdom as seed scattered and left to rise — a patient work we cannot hurry but can faithfully tend.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "rooted-in-prayer",
    title: "Rooted in Prayer",
    speaker: PASTOR_DESTINY,
    series: "Rooted",
    topic: "Prayer",
    date: "2026-11-29",
    durationMinutes: 41,
    scripture: "Luke 11:1–4",
    description:
      "Prayer is less a performance than a return. When the disciples asked to be taught, Jesus gave them a few simple sentences to live inside for the rest of their lives.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "rooted-in-community",
    title: "Rooted in Community",
    speaker: PASTOR_NGOZI,
    series: "Rooted",
    topic: "Community",
    date: "2026-11-22",
    durationMinutes: 36,
    scripture: "Acts 2:42–47",
    description:
      "No one grows alone. The first church shared meals, money, and long evenings — a picture of belonging that is still worth choosing today.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "rooted-in-the-word",
    title: "Rooted in the Word",
    speaker: PASTOR_NGOZI,
    series: "Rooted",
    topic: "Scripture",
    date: "2026-11-15",
    durationMinutes: 39,
    scripture: "Psalm 1:1–3",
    description:
      "The Scriptures are not a manual to master but a river to live beside. A look at what it means to be planted by the water of God's word.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "small-beginnings",
    title: "Small Beginnings",
    speaker: PASTOR_DESTINY,
    series: "The Unseen Kingdom",
    topic: "Faith",
    date: "2026-10-25",
    durationMinutes: 33,
    scripture: "Zechariah 4:10",
    description:
      "God is not embarrassed by small things. In a world that rewards scale, the kingdom keeps starting with a seed, a whisper, a handful of faithful people.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "the-weight-of-gentleness",
    title: "The Weight of Gentleness",
    speaker: PASTOR_NGOZI,
    series: "The Unseen Kingdom",
    topic: "Character",
    date: "2026-10-18",
    durationMinutes: 31,
    scripture: "Matthew 11:28–30",
    description:
      "Gentleness is not weakness; it is strength that has learned to rest. Jesus offers a yoke that is easy and a burden that is light.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "unseen-faithfulness",
    title: "Unseen Faithfulness",
    speaker: PASTOR_DESTINY,
    series: "The Unseen Kingdom",
    topic: "Faith",
    date: "2026-10-11",
    durationMinutes: 37,
    scripture: "Hebrews 11:1–3",
    description:
      "Most of the life of faith happens where no one is watching. A message for the unseen, ordinary Tuesdays that hold everything together.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "a-table-for-everyone",
    title: "A Table for Everyone",
    speaker: PASTOR_NGOZI,
    series: "The Unseen Kingdom",
    topic: "Community",
    date: "2026-10-04",
    durationMinutes: 35,
    scripture: "Luke 14:12–24",
    description:
      "The kingdom is shaped like a table with room to spare. Who we invite — and how we make room — reveals what we believe about God.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "a-letter-to-the-weary",
    title: "A Letter to the Weary",
    speaker: PASTOR_DESTINY,
    series: "Letters to the City",
    topic: "Hope",
    date: "2026-08-23",
    durationMinutes: 42,
    scripture: "Galatians 6:9",
    description:
      "Weariness is not a lack of faith; it is a signal that we were made to receive rest. A gentle word to anyone who is tired of doing good.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "faith-in-the-ordinary",
    title: "Faith in the Ordinary",
    speaker: PASTOR_DESTINY,
    series: "Letters to the City",
    topic: "Discipleship",
    date: "2026-08-16",
    durationMinutes: 32,
    scripture: "Colossians 3:23–24",
    description:
      "Faith is mostly lived in kitchens, offices, and traffic. Paul writes to a busy city about doing the ordinary things well, and for Someone.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "love-without-conditions",
    title: "Love Without Conditions",
    speaker: PASTOR_NGOZI,
    series: "Letters to the City",
    topic: "Love",
    date: "2026-08-09",
    durationMinutes: 36,
    scripture: "1 John 4:7–12",
    description:
      "We love because He first loved us. A clear-eyed look at the source and shape of a love that is not earned and cannot be lost.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "who-god-says-he-is",
    title: "Who God Says He Is",
    speaker: PASTOR_NGOZI,
    series: "Foundations",
    topic: "Theology",
    date: "2026-06-14",
    durationMinutes: 40,
    scripture: "Exodus 34:6–7",
    description:
      "Before we say anything about ourselves, we listen to what God says about Himself: merciful, gracious, slow to anger, abounding in love.",
    videoSrc: SAMPLE_VIDEO,
  },
  {
    slug: "the-practice-of-stillness",
    title: "The Practice of Stillness",
    speaker: PASTOR_DESTINY,
    series: "Foundations",
    topic: "Prayer",
    date: "2026-05-31",
    durationMinutes: 29,
    scripture: "Psalm 46:10",
    description:
      "Stillness is not the absence of noise but the presence of God. A practical, unhurried guide to being still before Him.",
    videoSrc: SAMPLE_VIDEO,
  },
];
