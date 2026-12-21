import type { Sermon } from "@/types";
import { SermonVisual } from "./sermon-visual";
import { SermonPlayer } from "./sermon-player";

/**
 * Turns any YouTube watch / share / live URL into a privacy-friendly embed.
 * Returns null if no video id can be found.
 */
export function toYouTubeEmbed(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    let id = "";
    if (host === "youtu.be") {
      id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (host.endsWith("youtube.com")) {
      if (parsed.pathname.startsWith("/watch")) {
        id = parsed.searchParams.get("v") ?? "";
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (["embed", "live", "shorts", "v"].includes(parts[0])) {
          id = parts[1] ?? "";
        }
      }
    }
    return /^[\w-]{6,}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : null;
  } catch {
    return null;
  }
}

export function toFacebookEmbed(url: string): string {
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
    url,
  )}&show_text=false&autoplay=false`;
}

/**
 * Sermon media with graceful fallbacks, so admins can publish with whatever
 * they have:
 *   1. `videoSrc` — self-hosted MP4 played by our custom player
 *   2. `youtubeUrl` — privacy-friendly YouTube embed
 *   3. `facebookUrl` — Facebook video embed
 *   4. otherwise a calm "recording coming soon" poster
 */
export function SermonMedia({ sermon }: { sermon: Sermon }) {
  if (sermon.videoSrc) {
    return <SermonPlayer sermon={sermon} />;
  }

  if (sermon.youtubeUrl) {
    const embed = toYouTubeEmbed(sermon.youtubeUrl);
    if (embed) {
      return (
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-player shadow-lift ring-1 ring-black/5 md:rounded-3xl">
          <iframe
            src={embed}
            title={`${sermon.title} — video`}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 size-full border-0"
          />
        </div>
      );
    }
  }

  if (sermon.facebookUrl) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-player shadow-lift ring-1 ring-black/5 md:rounded-3xl">
        <iframe
          src={toFacebookEmbed(sermon.facebookUrl)}
          title={`${sermon.title} — video`}
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-surface-muted shadow-lift ring-1 ring-black/5 md:rounded-3xl">
        <SermonVisual sermon={sermon} />
      </div>
      <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center text-[13px] leading-relaxed text-muted">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          Recording coming soon
        </span>
        <span>Check back here, or join us live on YouTube &amp; Facebook.</span>
      </p>
    </div>
  );
}
