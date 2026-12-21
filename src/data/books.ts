import type { Book } from "@/lib/content-types";

/**
 * Demo reading list for the Youth Community's "book of the month" (editable
 * in /adb → Books). The linked PDFs are tiny placeholder files in
 * public/books/ — replace them with each book's Google Drive link in Parish
 * Studio.
 */
export const books: Book[] = [
  {
    id: "atomic-habits-2027-1",
    title: "Atomic Habits",
    author: "James Clear",
    year: 2027,
    month: 1,
    description:
      "Our January pick: tiny changes, remarkable results. A practical look at how small, repeatable habits shape the person we are becoming.",
    fileUrl: "/books/atomic-habits.pdf",
    fileName: "atomic-habits.pdf",
    fileSize: 1280,
    fileType: "PDF",
  },
  {
    id: "the-50th-law-2026-12",
    title: "The 50th Law",
    author: "50 Cent and Robert Greene",
    year: 2026,
    month: 12,
    description:
      "This month's read: a study in courage and fearlessness, and what it looks like to move through life without being paralysed by fear.",
    fileUrl: "/books/the-50th-law.pdf",
    fileName: "the-50th-law.pdf",
    fileSize: 1293,
    fileType: "PDF",
  },
  {
    id: "the-48-laws-of-power-2026-11",
    title: "The 48 Laws of Power",
    author: "Robert Greene",
    year: 2026,
    month: 11,
    description:
      "November's selection: a challenging study of influence and human nature, best read together and weighed against Scripture.",
    fileUrl: "/books/the-48-laws-of-power.pdf",
    fileName: "the-48-laws-of-power.pdf",
    fileSize: 1289,
    fileType: "PDF",
  },
  {
    id: "the-7-habits-of-highly-effective-people-2026-10",
    title: "The 7 Habits of Highly Effective People",
    author: "Stephen R. Covey",
    year: 2026,
    month: 10,
    description:
      "October's book: a classic on character, responsibility, and living with purpose at home, at school, and at work.",
    fileUrl: "/books/the-7-habits-of-highly-effective-people.pdf",
    fileName: "the-7-habits-of-highly-effective-people.pdf",
    fileSize: 1311,
    fileType: "PDF",
  },
  {
    id: "lifes-greatest-secret-2026-9",
    title: "Life's Greatest Secret",
    author: "Matthew Cobb",
    year: 2026,
    month: 9,
    description:
      "September's pick: the story of how scientists uncovered the code of life, and a reminder of the wonder woven into creation.",
    fileUrl: "/books/lifes-greatest-secret.pdf",
    fileName: "lifes-greatest-secret.pdf",
    fileSize: 1290,
    fileType: "PDF",
  },
];
