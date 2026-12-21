export type LivePlatform = "youtube" | "facebook" | "mixlr";

export interface LiveLink {
  id: string;
  platform: LivePlatform;
  url: string;
}

export interface LivePlatformInfo {
  id: LivePlatform;
  /** Admin-facing name, used in the platform selector. */
  label: string;
  /** Short name used inside validation messages. */
  short: string;
  /** Public button text. */
  action: string;
  placeholder: string;
  hostHint: string;
  /** Fixed button colours (readable with white text in both themes). */
  buttonClass: string;
}

export const LIVE_PLATFORMS: LivePlatformInfo[] = [
  {
    id: "youtube",
    label: "YouTube Live",
    short: "YouTube",
    action: "Watch Live on YouTube",
    placeholder: "https://www.youtube.com/@YourChannel/streams",
    hostHint: "youtube.com or youtu.be",
    buttonClass: "bg-[#d81810] hover:bg-[#bd150e]",
  },
  {
    id: "facebook",
    label: "Facebook Live",
    short: "Facebook",
    action: "Watch Live on Facebook",
    placeholder: "https://www.facebook.com/YourPage/live",
    hostHint: "facebook.com or fb.watch",
    buttonClass: "bg-[#1466da] hover:bg-[#0f57bd]",
  },
  {
    id: "mixlr",
    label: "Mixlr",
    short: "Mixlr",
    action: "Listen Live on Mixlr",
    placeholder: "https://mixlr.com/your-channel or https://your-channel.mixlr.com",
    hostHint: "mixlr.com or your-channel.mixlr.com",
    buttonClass: "bg-[#c24a1e] hover:bg-[#a83f19]",
  },
];

export function isLivePlatform(value: unknown): value is LivePlatform {
  return value === "youtube" || value === "facebook" || value === "mixlr";
}

export function livePlatformInfo(platform: LivePlatform): LivePlatformInfo {
  return LIVE_PLATFORMS.find((item) => item.id === platform) ?? LIVE_PLATFORMS[0];
}

function parseUrl(value: string): URL | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url;
  } catch {
    return null;
  }
}

/** Recognises which platform a URL belongs to, or null if none match. */
export function detectPlatform(value: string): LivePlatform | null {
  const url = parseUrl(value);
  if (!url) return null;
  const host = url.hostname.toLowerCase();
  if (host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com")) {
    return "youtube";
  }
  if (
    host === "fb.watch" ||
    host === "fb.com" ||
    host === "facebook.com" ||
    host.endsWith(".facebook.com")
  ) {
    return "facebook";
  }
  if (host === "mixlr.com" || host.endsWith(".mixlr.com")) {
    return "mixlr";
  }
  return null;
}

export type LiveUrlCheck =
  | { ok: true; url: string }
  | { ok: false; error: string };

/**
 * Confirms that a link really belongs to the platform the admin selected.
 * Rejects wrong-platform links (e.g. a Facebook URL filed under YouTube) with
 * a message that names what the link actually looks like.
 */
export function validateLiveUrl(
  platform: LivePlatform,
  rawValue: string,
): LiveUrlCheck {
  const info = livePlatformInfo(platform);
  const value = rawValue.trim();
  if (!value) {
    return { ok: false, error: "Paste the link first." };
  }
  const url = parseUrl(value);
  if (!url) {
    return {
      ok: false,
      error: "Enter a full link starting with https:// (or http://).",
    };
  }
  if (url.protocol === "http:") {
    return {
      ok: false,
      error: "Use the https:// version of the link.",
    };
  }
  const detected = detectPlatform(value);
  if (detected === platform) {
    if (
      platform === "mixlr" &&
      url.hostname.toLowerCase() === "mixlr.com" &&
      url.pathname.replace(/\/+$/, "") === ""
    ) {
      return {
        ok: false,
        error:
          "That is the Mixlr homepage. Use your channel's address instead, e.g. https://mixlr.com/your-channel.",
      };
    }
    return { ok: true, url: url.toString() };
  }
  if (detected) {
    return {
      ok: false,
      error: `That looks like a ${livePlatformInfo(detected).short} link, not ${info.label}. Pick the matching platform or paste the right link.`,
    };
  }
  return {
    ok: false,
    error: `That doesn't look like a ${info.label} link. Expected a ${info.hostHint} address.`,
  };
}

/** Public URL for a stored link (never renders broken non-URLs). */
export function safeLiveHref(value: string): string | null {
  const url = parseUrl(value);
  if (!url) return null;
  return url.protocol === "https:" ? url.toString() : null;
}
