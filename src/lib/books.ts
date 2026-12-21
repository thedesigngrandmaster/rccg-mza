import type { Book } from "./content-types";

export const BOOK_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function monthLabel(month: number) {
  return BOOK_MONTHS[Math.min(11, Math.max(0, Math.round(month) - 1))] ?? "";
}

export function formatFileSize(bytes?: number) {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} KB`;
  return `${Math.round(bytes / (1024 * 102.4)) / 10} MB`;
}

/** e.g. "PDF, 1.3 KB" */
export function bookFileLabel(book: Book) {
  const parts = [book.fileType?.toUpperCase(), formatFileSize(book.fileSize)].filter(
    Boolean,
  );
  return parts.join(", ");
}

/** Download link; uploaded files get an attachment header via ?download=. */
export function bookDownloadHref(book: Book) {
  if (!book.fileUrl) return null;
  const fallbackName = `${book.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${(book.fileType || "pdf").toLowerCase()}`;
  const name = book.fileName || fallbackName;
  if (book.fileUrl.startsWith("/uploads/")) {
    return `${book.fileUrl}?download=${encodeURIComponent(name)}`;
  }
  return book.fileUrl;
}

/** Newest first: by year, then month. */
export function sortBooks(books: Book[]) {
  return [...books].sort((a, b) => b.year - a.year || b.month - a.month || a.title.localeCompare(b.title));
}

export interface BookYearGroup {
  year: number;
  books: Book[];
}

export function groupBooksByYear(books: Book[]): BookYearGroup[] {
  const sorted = sortBooks(books);
  const map = new Map<number, Book[]>();
  for (const book of sorted) {
    const list = map.get(book.year) ?? [];
    list.push(book);
    map.set(book.year, list);
  }
  return Array.from(map.entries()).map(([year, list]) => ({ year, books: list }));
}

/** Lagos month key for "now": year * 12 + (month - 1). */
export function lagosMonthKey(now: Date = new Date()) {
  const lagos = new Date(now.getTime() + (60 + now.getTimezoneOffset()) * 60000);
  return { year: lagos.getFullYear(), month: lagos.getMonth() + 1 };
}

export function isCurrentMonth(book: Book, now: Date = new Date()) {
  const current = lagosMonthKey(now);
  return book.year === current.year && book.month === current.month;
}

/**
 * The featured "book of the month": the one for the current Lagos month, else
 * the most recent past pick, else the soonest upcoming one.
 */
export function featuredBook(books: Book[], now: Date = new Date()): Book | null {
  if (books.length === 0) return null;
  const { year, month } = lagosMonthKey(now);
  const nowKey = year * 12 + (month - 1);
  const exact = books.find((b) => b.year === year && b.month === month);
  if (exact) return exact;
  const past = books
    .filter((b) => b.year * 12 + (b.month - 1) <= nowKey)
    .sort((a, b) => b.year * 12 + b.month - (a.year * 12 + a.month));
  if (past[0]) return past[0];
  return sortBooks(books).slice(-1)[0] ?? null;
}

/** Deterministic flat colour cover for books without an uploaded image. */
export function bookCoverTone(id: string) {
  const tones = [
    "bg-[#1a1468]",
    "bg-[#9f1a20]",
    "bg-[#1f2a44]",
    "bg-[#144a3a]",
    "bg-[#4a2a5e]",
    "bg-[#7a3a1c]",
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return tones[hash % tones.length];
}
