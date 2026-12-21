import { constants as fsConstants, promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { get as blobGet, list as blobList, put as blobPut } from "@vercel/blob";
import { Pool } from "pg";
import { defaultContent } from "@/data/defaults";
import {
  eventCategories,
  type DatedEvent,
  type EventCategory,
  type RegularEvent,
} from "@/data/events";
import {
  announcementCategories,
  type Announcement,
  type AnnouncementCategory,
} from "@/data/announcements";
import type { Sermon, ServiceTime } from "@/types";
import type { Book, SiteContent } from "./content-types";
import { slugify } from "./content-utils";
import { isLivePlatform, validateLiveUrl, type LiveLink } from "./live-platforms";
import { isLocalBookFile, parseGoogleDriveLink } from "./books";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "content.json");
const ADMIN_FILE = path.join(DATA_DIR, "admin.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

const str = (v: unknown) => (typeof v === "string" ? v : "");
const isoDate = (v: unknown, fallback: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(str(v)) ? str(v) : fallback;
const optionalStr = (v: unknown) => {
  const s = str(v).trim();
  return s ? s : undefined;
};
const time24 = (v: unknown, fallback: string) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(str(v)) ? str(v) : fallback;

function normalizeSermon(raw: unknown, index: number): Sermon {
  const r = (raw ?? {}) as Record<string, unknown>;
  const title = str(r.title).trim();
  if (!title) throw new Error(`Sermon ${index + 1} needs a title.`);
  const slug = slugify(str(r.slug) || title);
  if (!slug) throw new Error(`Could not create a URL slug for “${title}”.`);
  const speaker = (r.speaker ?? {}) as Record<string, unknown>;
  const today = new Date().toISOString().slice(0, 10);
  const sermon: Sermon = {
    slug,
    title,
    speaker: {
      name: str(speaker.name).trim() || "Mount Zion Assembly",
      role: str(speaker.role).trim(),
    },
    series: str(r.series).trim() || "General",
    topic: str(r.topic).trim(),
    date: isoDate(r.date, today),
    durationMinutes: Math.max(
      1,
      Math.min(600, Math.round(Number(r.durationMinutes) || 30)),
    ),
    scripture: str(r.scripture).trim(),
    description: str(r.description).trim(),
  };
  const videoSrc = optionalStr(r.videoSrc);
  const youtubeUrl = optionalStr(r.youtubeUrl);
  const facebookUrl = optionalStr(r.facebookUrl);
  const coverImage = optionalStr(r.coverImage);
  if (videoSrc) sermon.videoSrc = videoSrc;
  if (youtubeUrl) sermon.youtubeUrl = youtubeUrl;
  if (facebookUrl) sermon.facebookUrl = facebookUrl;
  if (coverImage) sermon.coverImage = coverImage;
  if (r.featured === true) sermon.featured = true;
  return sermon;
}

function normalizeEvents(raw: unknown) {
  const r = Array.isArray(raw) ? raw : [];
  return r.map((item, index) => {
    const x = (item ?? {}) as Record<string, unknown>;
    const title = str(x.title).trim();
    if (!title) throw new Error(`Event ${index + 1} needs a title.`);
    const category = eventCategories.includes(x.category as EventCategory)
      ? (x.category as EventCategory)
      : "Gathering";
    const event: DatedEvent = {
      id: slugify(str(x.id) || title) || `event-${index + 1}`,
      title,
      date: isoDate(x.date, new Date().toISOString().slice(0, 10)),
      time: str(x.time).trim(),
      category,
      location: str(x.location).trim(),
      description: str(x.description).trim(),
    };
    if (x.featured === true) event.featured = true;
    return event;
  });
}

function normalizeRegular(raw: unknown): RegularEvent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const x = (item ?? {}) as Record<string, unknown>;
      return {
        name: str(x.name).trim(),
        cadence: str(x.cadence).trim(),
        description: str(x.description).trim(),
      };
    })
    .filter((item) => item.name);
}

function normalizeAnnouncements(raw: unknown): Announcement[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, index) => {
    const x = (item ?? {}) as Record<string, unknown>;
    const title = str(x.title).trim();
    if (!title) throw new Error(`Announcement ${index + 1} needs a title.`);
    const category = announcementCategories.includes(
      x.category as AnnouncementCategory,
    )
      ? (x.category as AnnouncementCategory)
      : "Church-wide";
    const announcement: Announcement = {
      id: slugify(str(x.id) || title) || `announcement-${index + 1}`,
      date: isoDate(x.date, new Date().toISOString().slice(0, 10)),
      title,
      category,
      body: str(x.body).trim(),
    };
    if (x.pinned === true) announcement.pinned = true;
    return announcement;
  });
}

function normalizeBooks(raw: unknown): Book[] {
  if (!Array.isArray(raw)) return [];
  const ids = new Set<string>();
  return raw.map((item, index) => {
    const x = (item ?? {}) as Record<string, unknown>;
    const title = str(x.title).trim();
    if (!title) throw new Error(`Book ${index + 1} needs a title.`);
    const author = str(x.author).trim();
    if (!author) throw new Error(`“${title}” needs an author.`);
    const year = Math.round(Number(x.year));
    if (!Number.isInteger(year) || year < 1800 || year > 2200) {
      throw new Error(`“${title}” needs a valid year (for example 2026).`);
    }
    const month = Math.round(Number(x.month));
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new Error(`“${title}” needs a month between January and December.`);
    }
    const baseId = slugify(str(x.id) || `${title}-${year}-${month}`) || `book-${year}-${month}`;
    let id = baseId;
    let n = 2;
    while (ids.has(id)) id = `${baseId}-${n++}`;
    ids.add(id);

    const book: Book = {
      id,
      title,
      author,
      year,
      month,
      description: str(x.description).trim(),
    };
    const coverImage = optionalStr(x.coverImage);
    const fileUrl = optionalStr(x.fileUrl);
    const fileName = optionalStr(x.fileName);
    const fileType = optionalStr(x.fileType);
    const fileSize = Number(x.fileSize);
    if (coverImage) book.coverImage = coverImage;
    if (fileUrl) {
      if (isLocalBookFile(fileUrl)) {
        // Bundled placeholder or legacy upload.
        book.fileUrl = fileUrl;
        if (fileName) book.fileName = fileName;
        if (fileType) book.fileType = fileType.toUpperCase();
        if (Number.isFinite(fileSize) && fileSize > 0) {
          book.fileSize = Math.round(fileSize);
        }
      } else {
        const drive = parseGoogleDriveLink(fileUrl);
        if (!drive.ok) {
          throw new Error(`“${title}” has an invalid book link. ${drive.error}`);
        }
        // Store the canonical Drive view URL; the public site converts it to
        // Google's direct-download URL, so files use no storage here.
        book.fileUrl = drive.viewUrl;
      }
    }
    return book;
  });
}

function normalizeServices(raw: unknown, fallback: ServiceTime[]): ServiceTime[] {
  if (!Array.isArray(raw)) return fallback;
  return raw.map((item, index) => {
    const x = (item ?? {}) as Record<string, unknown>;
    const name = str(x.name).trim();
    if (!name) throw new Error(`Service ${index + 1} needs a name.`);
    const weekday = Number(x.weekday);
    return {
      day: str(x.day).trim() || "Sunday",
      name,
      time: str(x.time).trim(),
      startLocal: time24(x.startLocal, "09:00"),
      endLocal: time24(x.endLocal, "11:00"),
      weekday:
        Number.isInteger(weekday) && weekday >= 0 && weekday <= 6 ? weekday : 0,
      note: str(x.note).trim(),
    };
  });
}

/**
 * Validates a live-links array: every entry must name a known platform and
 * must be a real link for that platform (YouTube → youtube.com/youtu.be,
 * Facebook → facebook.com/fb.watch, Mixlr → mixlr.com or *.mixlr.com).
 */
function normalizeLiveLinks(raw: unknown): LiveLink[] {
  if (!Array.isArray(raw)) return [];
  const ids = new Set<string>();
  return raw.map((item, index) => {
    const x = (item ?? {}) as Record<string, unknown>;
    const platform = x.platform;
    if (!isLivePlatform(platform)) {
      throw new Error(
        `Live link ${index + 1} has no valid platform. Choose YouTube Live, Facebook Live, or Mixlr.`,
      );
    }
    const check = validateLiveUrl(platform, str(x.url));
    if (!check.ok) throw new Error(`Live link ${index + 1}: ${check.error}`);
    const base = slugify(str(x.id) || `${platform}-live`) || `${platform}-live`;
    let id = base;
    let n = 2;
    while (ids.has(id)) id = `${base}-${n++}`;
    ids.add(id);
    return { id, platform, url: check.url };
  });
}

/**
 * Validate + sanitise a content document against the current schema.
 * Used both for the admin PUT payload and when loading the stored file, so
 * stale fields always fall back to defaults.
 */
export function normalizeContent(raw: unknown): SiteContent {
  if (!raw || typeof raw !== "object") {
    throw new Error("Content must be a JSON object.");
  }
  const base = defaultContent();
  const r = raw as Record<string, unknown>;

  const sermons = Array.isArray(r.sermons)
    ? r.sermons.map((s: unknown, i: number) => normalizeSermon(s, i))
    : base.sermons;

  const seen = new Set<string>();
  for (const sermon of sermons) {
    if (seen.has(sermon.slug)) {
      throw new Error(
        `Two sermons share the slug “${sermon.slug}”. Slugs must be unique.`,
      );
    }
    seen.add(sermon.slug);
  }

  const seriesInput = Array.isArray(r.series) ? r.series : base.series;
  const seriesSeen = new Set<string>();
  const series = seriesInput
    .map((item: unknown, index: number) => {
      const x = (item ?? {}) as Record<string, unknown>;
      const name = str(x.name).trim();
      if (!name) throw new Error(`Series ${index + 1} needs a name.`);
      return {
        name,
        startDate: isoDate(x.startDate, new Date().toISOString().slice(0, 10)),
        description: str(x.description).trim(),
      };
    })
    .filter((item: { name: string }) => {
      if (seriesSeen.has(item.name)) return false;
      seriesSeen.add(item.name);
      return true;
    });

  const giving = (r.giving ?? {}) as Record<string, unknown>;
  const settings = (r.settings ?? {}) as Record<string, unknown>;
  const live = (settings.live ?? {}) as Record<string, unknown>;
  const announcement = (settings.announcement ?? {}) as Record<string, unknown>;
  const whatsapp = (settings.whatsapp ?? {}) as Record<string, unknown>;
  const address = (settings.address ?? {}) as Record<string, unknown>;
  const events = (r.events ?? {}) as Record<string, unknown>;

  // Live links: new shape is `links: LiveLink[]`; migrate older stores that
  // only had youtubeUrl / facebookUrl / mixlrUrl fields.
  let links: LiveLink[];
  if (Array.isArray(live.links)) {
    links = normalizeLiveLinks(live.links);
  } else {
    const migrated: LiveLink[] = [];
    for (const platform of ["youtube", "facebook", "mixlr"] as const) {
      const legacy = optionalStr(live[`${platform}Url`]);
      if (!legacy) continue;
      const check = validateLiveUrl(platform, legacy);
      if (check.ok) {
        migrated.push({ id: `${platform}-live`, platform, url: check.url });
      }
    }
    links = migrated.length > 0 ? migrated : base.settings.live.links;
  }

  return {
    sermons,
    series,
    events: {
      dated: Array.isArray(events.dated)
        ? normalizeEvents(events.dated)
        : base.events.dated,
      regular: Array.isArray(events.regular)
        ? normalizeRegular(events.regular)
        : base.events.regular,
    },
    announcements: Array.isArray(r.announcements)
      ? normalizeAnnouncements(r.announcements)
      : base.announcements,
    books: Array.isArray(r.books) ? normalizeBooks(r.books) : base.books,
    giving: {
      configured: giving.configured === true,
      bankName: str(giving.bankName).trim(),
      accountName: str(giving.accountName).trim() || base.giving.accountName,
      accountNumber: str(giving.accountNumber).trim(),
      referenceNote: str(giving.referenceNote).trim(),
    },
    settings: {
      services: normalizeServices(settings.services, base.settings.services),
      live: {
        links,
        forceLive: live.forceLive === true,
      },
      announcement: {
        id: str(announcement.id).trim() || base.settings.announcement.id,
        text: str(announcement.text).trim(),
        href: str(announcement.href).trim() || "/",
        linkLabel: str(announcement.linkLabel).trim() || "Details",
      },
      whatsapp: {
        url: str(whatsapp.url).trim() || base.settings.whatsapp.url,
      },
      address: {
        street: str(address.street).trim() || base.settings.address.street,
        area: str(address.area).trim() || base.settings.address.area,
        city: str(address.city).trim() || base.settings.address.city,
        country: str(address.country).trim() || base.settings.address.country,
      },
    },
  };
}

/* ---------------------------------------------------------------------------
   Storage layer — three interchangeable drivers:

   1. DATABASE_URL set       → Postgres (content JSONB, uploads bytea, admin
                               password hash). Works with Neon or any Postgres.
   2. BLOB_STORE_ID / token  → Vercel Blob, private access (first-party; the
                               store connected to the Vercel project injects
                               BLOB_STORE_ID + an OIDC token automatically).
   3. neither                → local file store (.data/) for development and
                               self-hosted / VPS deployments with a disk.

   Content, uploaded files and the admin credential all go through the same
   chosen driver, so there is a single source of truth in every environment.
--------------------------------------------------------------------------- */
const DATABASE_URL =
  process.env.DATABASE_URL?.trim() ||
  process.env.POSTGRES_URL?.trim() ||
  process.env.POSTGRES_PRISMA_URL?.trim() ||
  process.env.NEON_DATABASE_URL?.trim() ||
  "";
const BLOB_STORE_ID = process.env.BLOB_STORE_ID?.trim() || "";
const BLOB_TOKEN = process.env.BLOB_READ_WRITE_TOKEN?.trim() || "";
const BLOB_PREFIX = "parish-studio";
const BLOB_CONTENT_PATH = `${BLOB_PREFIX}/content.json`;
const BLOB_ADMIN_PATH = `${BLOB_PREFIX}/admin.json`;

export type StorageKind = "postgres" | "vercel-blob" | "file";

type PoolGlobal = {
  __mzaPgPool?: Pool;
  __mzaPgSchema?: Promise<void>;
};
const poolGlobal = globalThis as unknown as PoolGlobal;

export function storageDriver(): StorageKind {
  if (DATABASE_URL) return "postgres";
  if (BLOB_STORE_ID || BLOB_TOKEN) return "vercel-blob";
  return "file";
}

function isPostgres() {
  return storageDriver() === "postgres";
}
function isBlob() {
  return storageDriver() === "vercel-blob";
}

function getPool() {
  if (!poolGlobal.__mzaPgPool) {
    const needsSsl =
      !/localhost|127\.0\.0\.1/.test(DATABASE_URL) &&
      !/sslmode=disable/.test(DATABASE_URL);
    poolGlobal.__mzaPgPool = new Pool({
      connectionString: DATABASE_URL,
      max: 3,
      idleTimeoutMillis: 10_000,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    });
  }
  return poolGlobal.__mzaPgPool;
}

/** Creates the tables on first use (idempotent). */
async function ensureSchema() {
  if (!poolGlobal.__mzaPgSchema) {
    poolGlobal.__mzaPgSchema = (async () => {
      const pool = getPool();
      await pool.query(
        "CREATE TABLE IF NOT EXISTS site_content (id smallint PRIMARY KEY CHECK (id = 1), content jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())",
      );
      await pool.query(
        "CREATE TABLE IF NOT EXISTS uploads (name text PRIMARY KEY, content_type text NOT NULL, bytes bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now())",
      );
      await pool.query(
        "CREATE TABLE IF NOT EXISTS admin_auth (id smallint PRIMARY KEY CHECK (id = 1), password_hash text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())",
      );
    })().catch((error) => {
      poolGlobal.__mzaPgSchema = undefined;
      throw error;
    });
  }
  await poolGlobal.__mzaPgSchema;
}

function storageWriteError(error: unknown) {
  const code = (error as NodeJS.ErrnoException)?.code;
  if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
    return new Error(
      "This deployment has no persistent storage. Connect Vercel Blob or set DATABASE_URL (Postgres) in the hosting environment, then try again.",
    );
  }
  return error;
}

/** Reads and parses a private JSON blob; null when it does not exist yet. */
async function blobReadJson(pathname: string): Promise<unknown | null> {
  const result = await blobGet(pathname, { access: "private", useCache: false });
  if (!result) return null;
  const text = await new Response(result.stream).text();
  return JSON.parse(text) as unknown;
}

async function blobWriteJson(pathname: string, data: unknown) {
  await blobPut(pathname, JSON.stringify(data), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

/** True when the active driver can actually persist writes right now. */
export async function isStorageReady(): Promise<boolean> {
  if (isPostgres()) {
    try {
      await ensureSchema();
      await getPool().query("SELECT 1");
      return true;
    } catch (error) {
      console.error("[storage] Postgres is not reachable.", error);
      return false;
    }
  }
  if (isBlob()) {
    try {
      await blobList({ prefix: `${BLOB_PREFIX}/`, limit: 1 });
      return true;
    } catch (error) {
      console.error("[storage] Vercel Blob is not reachable.", error);
      return false;
    }
  }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.access(DATA_DIR, fsConstants.W_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads the content document from the active driver, throwing if the driver
 * itself is unreachable (as opposed to "nothing stored yet"). Admin routes and
 * the dashboard use this so a storage outage never looks like empty content.
 */
export async function readContentStrict(): Promise<SiteContent> {
  if (isPostgres()) {
    await ensureSchema();
    const { rows } = await getPool().query<{ content: unknown }>(
      "SELECT content FROM site_content WHERE id = 1",
    );
    return rows[0] ? normalizeContent(rows[0].content) : defaultContent();
  }
  if (isBlob()) {
    const raw = await blobReadJson(BLOB_CONTENT_PATH);
    return raw ? normalizeContent(raw) : defaultContent();
  }
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return normalizeContent(JSON.parse(raw));
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") {
      return defaultContent();
    }
    throw error;
  }
}

/**
 * Public read: falls back to seed content if storage is unreachable so the
 * public website stays online during a transient storage error.
 */
export async function readContent(): Promise<SiteContent> {
  try {
    return await readContentStrict();
  } catch (error) {
    console.error("[content] Read failed; serving seed content.", error);
    return defaultContent();
  }
}

/** Per-request memoised read for server components. */
export const getContent = cache(async (): Promise<SiteContent> => readContent());

/** Atomic write of the full content document. */
export async function writeContent(next: SiteContent): Promise<SiteContent> {
  const normalized = normalizeContent(next);
  if (isPostgres()) {
    await ensureSchema();
    await getPool().query(
      "INSERT INTO site_content (id, content, updated_at) VALUES (1, $1::jsonb, now()) ON CONFLICT (id) DO UPDATE SET content = EXCLUDED.content, updated_at = now()",
      [JSON.stringify(normalized)],
    );
    return normalized;
  }
  if (isBlob()) {
    await blobWriteJson(BLOB_CONTENT_PATH, normalized);
    return normalized;
  }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(normalized, null, 2), "utf8");
    await fs.rename(tmp, DATA_FILE);
    return normalized;
  } catch (error) {
    throw storageWriteError(error);
  }
}

/* ----------------------------------------------------------- uploads */
export async function putUpload(name: string, contentType: string, bytes: Buffer) {
  if (isPostgres()) {
    await ensureSchema();
    await getPool().query(
      "INSERT INTO uploads (name, content_type, bytes) VALUES ($1, $2, $3) ON CONFLICT (name) DO UPDATE SET content_type = EXCLUDED.content_type, bytes = EXCLUDED.bytes",
      [name, contentType, bytes],
    );
    return;
  }
  if (isBlob()) {
    await blobPut(`${BLOB_PREFIX}/uploads/${name}`, bytes, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
    });
    return;
  }
  try {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOADS_DIR, name), bytes);
  } catch (error) {
    throw storageWriteError(error);
  }
}

export async function getUpload(
  name: string,
): Promise<{ contentType: string; bytes: Buffer } | null> {
  if (isPostgres()) {
    try {
      await ensureSchema();
      const { rows } = await getPool().query<{
        content_type: string;
        bytes: Buffer;
      }>("SELECT content_type, bytes FROM uploads WHERE name = $1", [name]);
      return rows[0]
        ? { contentType: rows[0].content_type, bytes: rows[0].bytes }
        : null;
    } catch (error) {
      console.error("[content] Postgres upload read failed.", error);
      return null;
    }
  }
  if (isBlob()) {
    try {
      const result = await blobGet(`${BLOB_PREFIX}/uploads/${name}`, {
        access: "private",
        useCache: false,
      });
      if (!result) return null;
      const bytes = Buffer.from(await new Response(result.stream).arrayBuffer());
      return { contentType: "", bytes };
    } catch (error) {
      console.error("[content] Blob upload read failed.", error);
      return null;
    }
  }
  try {
    const bytes = await fs.readFile(path.join(UPLOADS_DIR, name));
    return { contentType: "", bytes };
  } catch {
    return null;
  }
}

/* ------------------------------------------------------ admin credential */
export async function readAdminAuth(): Promise<{ hash: string } | null> {
  if (isPostgres()) {
    await ensureSchema();
    const { rows } = await getPool().query<{ password_hash: string }>(
      "SELECT password_hash FROM admin_auth WHERE id = 1",
    );
    return rows[0] ? { hash: rows[0].password_hash } : null;
  }
  if (isBlob()) {
    const raw = (await blobReadJson(BLOB_ADMIN_PATH)) as {
      hash?: unknown;
    } | null;
    return raw && typeof raw.hash === "string" ? { hash: raw.hash } : null;
  }
  try {
    const raw = JSON.parse(await fs.readFile(ADMIN_FILE, "utf8")) as {
      hash?: unknown;
    };
    return typeof raw?.hash === "string" ? { hash: raw.hash } : null;
  } catch (error) {
    // No password chosen yet. Any other filesystem error is a real failure.
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") return null;
    throw error;
  }
}

export async function writeAdminAuth(hash: string): Promise<void> {
  if (isPostgres()) {
    await ensureSchema();
    await getPool().query(
      "INSERT INTO admin_auth (id, password_hash, updated_at) VALUES (1, $1, now()) ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = now()",
      [hash],
    );
    return;
  }
  if (isBlob()) {
    await blobWriteJson(BLOB_ADMIN_PATH, { hash });
    return;
  }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${ADMIN_FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify({ hash }, null, 2), "utf8");
    await fs.rename(tmp, ADMIN_FILE);
  } catch (error) {
    throw storageWriteError(error);
  }
}
