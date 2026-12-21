import Link from "next/link";
import type { Sermon } from "@/types";
import { cn, formatDate, formatDuration } from "@/lib/utils";
import { PlayGlyph } from "./play-glyph";
import { SermonVisual } from "./sermon-visual";

export function SermonCard({
  sermon,
  className,
}: {
  sermon: Sermon;
  className?: string;
}) {
  return (
    <article className={cn("group relative", className)}>
      <Link
        href={`/sermons/${sermon.slug}`}
        className="flex h-full flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-black/[0.06]">
          <SermonVisual
            sermon={sermon}
            className="transition-transform duration-500 ease-out-soft group-hover:scale-[1.02]"
          />

          {/* subtle fade only over uploaded photos so the hover play glyph reads */}
          {sermon.coverImage ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/10"
            />
          ) : null}

          {/* Covers stay pristine — the play hint appears on hover / keyboard focus */}
          <span className="absolute inset-0 hidden items-center justify-center md:flex">
            <PlayGlyph
              size="md"
              className="scale-90 opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
            />
          </span>
        </div>

        <div className="mt-4 flex flex-1 flex-col">
          <p className="text-[13px] font-medium text-accent">{sermon.series}</p>
          <h3 className="mt-1.5 line-clamp-2 text-pretty text-[1.0625rem] font-semibold leading-snug tracking-[-0.02em] text-foreground transition-colors duration-200 group-hover:text-brand md:text-lg">
            {sermon.title}
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            {sermon.speaker.name},{" "}
            <time dateTime={sermon.date}>{formatDate(sermon.date)}</time>,{" "}
            {formatDuration(sermon.durationMinutes)}
          </p>
        </div>
      </Link>
    </article>
  );
}
