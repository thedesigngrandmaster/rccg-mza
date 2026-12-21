import type { GivingDetails } from "@/lib/content-types";

/**
 * Default giving details. Admin edits these at /adb → Giving. While
 * `configured` is false, /give shows a calm "details coming soon" notice.
 */
export const givingDefaults: GivingDetails = {
  configured: false,
  bankName: "",
  accountName: "Mount Zion Assembly (RCCG)",
  accountNumber: "",
  referenceNote: "Please use your name as the transfer reference.",
};

/** Fixed, trustworthy notes shown beside the bank details on /give. */
export const givingNotes = [
  {
    title: "Bank transfer only",
    detail:
      "We do not collect card details on this website. Giving is by direct bank transfer.",
  },
  {
    title: "Given freely, received gratefully",
    detail:
      "Giving is voluntary. Every gift goes towards worship, outreach, and the everyday life of the church.",
  },
  {
    title: "Questions about giving?",
    detail:
      "Speak with any pastor after service, or reach us through our WhatsApp community on the Contact page.",
  },
];
