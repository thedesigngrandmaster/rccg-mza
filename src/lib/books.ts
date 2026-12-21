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

/**
 * Recognises a Google Drive file link and derives its direct-download URL.
 * Accepts the usual share forms:
 *   https://drive.google.com/file/d/<id>/view?usp=sharing
 *   https://drive.google.com/open?id=<id>
 *   https://drive.google.com/uc?id=<id>&export=download
 *   https://docs.google.com/file/d/<id>/view
 * Folder links and non-Drive URLs are rejected with an admin-friendly message.
 */
export type GoogleDriveLink =
  | { ok: true; id: string; viewUrl: string; downloadUrl: string }
  | { ok: false; error: string };

export function parseGoogleDriveLink(raw: string): GoogleDriveLink {
  const value = raw.trim();
  if (!value) {
    return { ok: false, error: "Paste a Google Drive link first." };
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return {
      ok: false,
      error: "Enter the full Google Drive link, starting with https://.",
    };
  }
  if (url.protocol !== "https:") {
    return { ok: false, error: "Use the https:// version of the Google Drive link." };
  }
  const host = url.hostname.toLowerCase();
  const allowedHost =
    host === "drive.google.com" ||
    host === "docs.google.com" ||
    host === "drive.usercontent.google.com";
  if (!allowedHost) {
    return {
      ok: false,
      error:
        "That isn't a Google Drive link. Open the book in Google Drive, share it, and paste that link.",
    };
  }
  const path = url.pathname;
  if (/\/folders?\//i.test(path) || path.replace(/\/+$/, "") === "/drive/folders") {
    return {
      ok: false,
      error:
        "That's a Google Drive folder link. Open the book file itself, copy its share link, and paste that instead.",
    };
  }
  const fromPath = path.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
  const id = fromPath?.[1] ?? url.searchParams.get("id") ?? "";
  if (!id) {
    return {
      ok: false,
      error:
        "That link doesn't point to a file in Google Drive. Open the book file in Drive and copy its share link (it contains /file/d/…).",
    };
  }
  if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) {
    return {
      ok: false,
      error: "That Google Drive file link looks incomplete. Copy the share link again.",
    };
  }
  return {
    ok: true,
    id,
    viewUrl: `https://drive.google.com/file/d/${id}/view`,
    downloadUrl: `https://drive.google.com/uc?export=download&id=${id}`,
  };
}

/** Bundled demo files (`/books/…`) and legacy uploads (`/uploads/…`). */
export function isLocalBookFile(url: string) {
  return /^\/(books|uploads)\/[A-Za-z0-9][A-Za-z0-9._-]*\.(pdf|epub)$/i.test(url);
}

export function isGoogleDriveBook(book: Pick<Book, "fileUrl">) {
  return Boolean(book.fileUrl && parseGoogleDriveLink(book.fileUrl).ok);
}

/** e.g. "PDF, 1.3 KB" for bundled files, "Google Drive" for Drive links. */
export function bookFileLabel(book: Book) {
  if (isGoogleDriveBook(book)) return "Google Drive";
  const parts = [book.fileType?.toUpperCase(), formatFileSize(book.fileSize)].filter(
    Boolean,
  );
  return parts.join(", ");
}

/**
 * Download link. Google Drive links become direct-download URLs served by
 * Google (so files never touch this site's storage); legacy uploaded files
 * get an attachment header via ?download=.
 */
export function bookDownloadHref(book: Book) {
  if (!book.fileUrl) return null;
  const drive = parseGoogleDriveLink(book.fileUrl);
  if (drive.ok) return drive.downloadUrl;
  const fallbackName = `${book.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${(book.fileType || "pdf").toLowerCase()}`;
  const name = book.fileName || fallbackName;
  if (book.fileUrl.startsWith("/uploads/")) {
    return `${book.fileUrl}?download=${encodeURIComponent(name)}`;
  }
  return book.fileUrl;
}

/** True when the download is hosted away from this site (open in a new tab). */
export function isExternalBookDownload(book: Book) {
  return isGoogleDriveBook(book);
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
