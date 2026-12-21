import {
  livePlatformInfo,
  safeLiveHref,
  type LiveLink,
  type LivePlatform,
} from "@/lib/live-platforms";
import {
  FacebookIcon,
  MixlrIcon,
  YouTubeIcon,
} from "@/components/ui/social-icons";
import { cn } from "@/lib/utils";

export function PlatformIcon({
  platform,
  className,
}: {
  platform: LivePlatform;
  className?: string;
}) {
  if (platform === "youtube") return <YouTubeIcon className={className} />;
  if (platform === "facebook") return <FacebookIcon className={className} />;
  return <MixlrIcon className={className} />;
}

/**
 * Platform-branded "watch / listen live" buttons built from the admin's live
 * links: YouTube (watch), Facebook (watch) and Mixlr (listen). Each link is
 * stored with the platform the admin selected and validated against.
 */
export function WatchLiveButtons({
  links,
  size = "md",
  layout = "stack",
  className,
}: {
  links: LiveLink[];
  size?: "sm" | "md";
  layout?: "stack" | "row";
  className?: string;
}) {
  const usable = links
    .map((link) => ({ ...link, href: safeLiveHref(link.url) }))
    .filter((link): link is LiveLink & { href: string } => Boolean(link.href));
  if (usable.length === 0) return null;

  const base =
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium tracking-[-0.01em] text-white shadow-soft transition-[background-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
  const dims = size === "sm" ? "h-10 px-4 text-sm" : "h-12 px-5 text-[15px]";

  return (
    <div
      className={cn(
        layout === "stack" ? "flex w-full flex-col gap-2.5" : "flex flex-wrap gap-2.5",
        className,
      )}
    >
      {usable.map((link) => {
        const info = livePlatformInfo(link.platform);
        return (
          <a
            key={link.id}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(base, dims, info.buttonClass)}
          >
            <PlatformIcon platform={link.platform} className="size-[18px] shrink-0" />
            {info.action}
          </a>
        );
      })}
    </div>
  );
}
