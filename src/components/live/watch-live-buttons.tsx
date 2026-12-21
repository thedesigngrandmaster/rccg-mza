import type { ServiceTime } from "@/types";
import { FacebookIcon, YouTubeIcon } from "@/components/ui/social-icons";
import { cn } from "@/lib/utils";

/**
 * Big, unmistakable "Watch Live" links. URLs come from the admin store
 * (settings.live) so they can be updated in /adb → Site & Live.
 */
export function WatchLiveButtons({
  youtubeUrl,
  facebookUrl,
  size = "md",
  layout = "stack",
  className,
}: {
  youtubeUrl: string;
  facebookUrl: string;
  size?: "sm" | "md";
  layout?: "stack" | "row";
  className?: string;
}) {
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
      <a
        href={youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(base, dims, "bg-[#d81810] hover:bg-[#bd150e]")}
      >
        <YouTubeIcon className="size-[18px]" />
        Watch Live on YouTube
      </a>
      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(base, dims, "bg-[#1466da] hover:bg-[#0f57bd]")}
      >
        <FacebookIcon className="size-[18px]" />
        Watch Live on Facebook
      </a>
    </div>
  );
}

export type { ServiceTime };
