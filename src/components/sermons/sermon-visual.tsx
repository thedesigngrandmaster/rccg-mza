import type { Sermon } from "@/types";
import { cn } from "@/lib/utils";
import { SermonCover } from "./sermon-cover";

/**
 * The sermon's visual:
 *  - admin-uploaded `coverImage` when present, otherwise
 *  - the built-in Medium-format editorial cover (`SermonCover`).
 * Fills its parent (which owns the aspect ratio + rounding).
 */
export function SermonVisual({
  sermon,
  className,
  eager = false,
}: {
  sermon: Sermon;
  className?: string;
  eager?: boolean;
}) {
  if (sermon.coverImage) {
    return (
      <span className={cn("absolute inset-0 block overflow-hidden bg-surface-muted", className)}>
        {/* Cover can be a local upload or a pasted external URL. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={sermon.coverImage}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover"
        />
      </span>
    );
  }
  return <SermonCover sermon={sermon} className={className} />;
}
