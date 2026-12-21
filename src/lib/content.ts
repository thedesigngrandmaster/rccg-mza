import { promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { Pool } from "pg";
import { defaultContent } from "@/data/defaults";
import { eventCategories, type DatedEvent, type EventCategory, type RegularEvent } from "@/data/events";
import { announcementCategories, type Announcement, type AnnouncementCategory } from "@/data/announcements";
import type { Sermon, ServiceTime } from "@/types";
import type { SiteContent } from "./content-types";
import { slugify } from "./content-utils";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "content.json");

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
  return raw.map((item) => {
    const x = (item ?? {}) as Record<string, unknown>;
    return {
      name: str(x.name).trim(),
      cadence: str(x.cadence).trim(),
      description: str(x.description).trim(),
    };
  }).filter((item) => item.name);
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
      weekday: Number.isInteger(weekday) && weekday >= 0 && weekday <= 6 ? weekday : 0,
      note: str(x.note).trim(),
    };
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
      throw new Error(`Two sermons share the slug “${sermon.slug}”. Slugs must be unique.`);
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
        youtubeUrl: str(live.youtubeUrl).trim() || base.settings.live.youtubeUrl,
        facebookUrl: str(live.facebookUrl).trim() || base.settings.live.facebookUrl,
        youtubeEmbedUrl: str(live.youtubeEmbedUrl).trim(),
        facebookEmbedUrl: str(live.facebookEmbedUrl).trim(),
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
   Storage layer
   - DATABASE_URL set  → Postgres (content JSONB + uploads as bytea). Works on
     Vercel / Neon / any managed Postgres with no extra services.
   - DATABASE_URL unset → local file store (.data/content.json + .data/uploads)
     for development and self-hosted / VPS deployments with a disk.
--------------------------------------------------------------------------- */
const DATABASE_URL = process.env.DATABASE_URL?.trim() || "";
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

type PoolGlobal = {
  __mzaPgPool?: Pool;
  __mzaPgSchema?: Promise<void>;
};
const poolGlobal = globalThis as unknown as PoolGlobal;

export function storageDriver(): "postgres" | "file" {
  return DATABASE_URL ? "postgres" : "file";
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

/** Creates the two tables on first use (idempotent). */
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
      "This deployment has no persistent storage. Set DATABASE_URL (Postgres) in the hosting environment, then try again.",
    );
  }
  return error;
}

/** Read the content document (falls back to seed content if nothing is stored). */
export async function readContent(): Promise<SiteContent> {
  if (DATABASE_URL) {
    try {
      await ensureSchema();
      const { rows } = await getPool().query<{ content: unknown }>(
        "SELECT content FROM site_content WHERE id = 1",
      );
      return rows[0] ? normalizeContent(rows[0].content) : defaultContent();
    } catch (error) {
      console.error("[content] Postgres read failed; serving seed content.", error);
      return defaultContent();
    }
  }
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return normalizeContent(JSON.parse(raw));
  } catch {
    return defaultContent();
  }
}

/** Per-request memoised read for server components. */
export const getContent = cache(async (): Promise<SiteContent> => readContent());

/** Atomic write of the full content document. */
export async function writeContent(next: SiteContent): Promise<SiteContent> {
  const normalized = normalizeContent(next);
  if (DATABASE_URL) {
    await ensureSchema();
    await getPool().query(
      "INSERT INTO site_content (id, content, updated_at) VALUES (1, $1::jsonb, now()) ON CONFLICT (id) DO UPDATE SET content = EXCLUDED.content, updated_at = now()",
      [JSON.stringify(normalized)],
    );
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
  if (DATABASE_URL) {
    await ensureSchema();
    await getPool().query(
      "INSERT INTO uploads (name, content_type, bytes) VALUES ($1, $2, $3) ON CONFLICT (name) DO UPDATE SET content_type = EXCLUDED.content_type, bytes = EXCLUDED.bytes",
      [name, contentType, bytes],
    );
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
  if (DATABASE_URL) {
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
  try {
    const bytes = await fs.readFile(path.join(UPLOADS_DIR, name));
    return { contentType: "", bytes };
  } catch {
    return null;
  }
}
