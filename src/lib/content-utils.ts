import type { Sermon } from "@/types";
import type { DatedEvent } from "@/data/events";
import type { SiteAddress } from "./content-types";

/** Newest first (stable for identical dates). */
export function sortSermons(sermons: Sermon[]) {
  return [...sermons].sort((a, b) => b.date.localeCompare(a.date));
}

export function findSermon(sermons: Sermon[], slug: string) {
  return sermons.find((s) => s.slug === slug);
}

export function recentSermons(
  sermons: Sermon[],
  count: number,
  excludeSlug?: string,
) {
  return sortSermons(sermons)
    .filter((s) => s.slug !== excludeSlug)
    .slice(0, count);
}

export function relatedSermons(
  sermons: Sermon[],
  current: Sermon,
  count = 3,
) {
  const others = sermons.filter((s) => s.slug !== current.slug);
  return others
    .map((sermon) => ({
      sermon,
      score:
        (sermon.series === current.series ? 2 : 0) +
        (sermon.speaker.name === current.speaker.name ? 1 : 0) +
        (sermon.topic === current.topic ? 1 : 0),
    }))
    .sort(
      (a, b) =>
        b.score - a.score || b.sermon.date.localeCompare(a.sermon.date),
    )
    .slice(0, count)
    .map((entry) => entry.sermon);
}

/** Soonest first. */
export function sortEvents(events: DatedEvent[]) {
  return [...events].sort((a, b) => a.date.localeCompare(b.date));
}

/** URL-safe slug: "Rooted in Grace!" → "rooted-in-grace" */
export function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatAddress(address: SiteAddress) {
  return `${address.street}, ${address.area}, ${address.city}`;
}

export function mapsUrlFor(address: SiteAddress) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    formatAddress(address),
  )}`;
}

/** "Pastor Adeoye Destiny" → "AD" */
export function initialsOf(name: string) {
  return name
    .replace(/^(pastor|minister|rev\.?|reverend|deacon|deaconess)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");
}

/** For UI previews in the admin: even when a sermon is not yet published. */
export function sermonReadingLabel(minutes: number) {
  return `${Math.max(1, Math.round(minutes || 1))} min watch`;
}
