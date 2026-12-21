import Link from "next/link";
import type { Sermon } from "@/types";
import { formatDate } from "@/lib/utils";
import { SermonVisual } from "./sermon-visual";

export function RelatedSermons({ sermons }: { sermons: Sermon[] }) {
  return (
    <ul className="divide-y divide-border">
      {sermons.map((sermon) => (
        <li key={sermon.slug}>
          <Link
            href={`/sermons/${sermon.slug}`}
            className="group -mx-2 flex items-center gap-4 rounded-2xl px-2 py-4 transition-colors duration-200 first:pt-0 hover:bg-surface-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="relative block aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-xl bg-white shadow-soft ring-1 ring-black/[0.06] sm:w-32">
              <SermonVisual
                sermon={sermon}
                className="transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-medium text-accent">{sermon.series}</span>
              <span className="mt-1 block text-pretty text-[15px] font-semibold leading-snug tracking-[-0.015em] text-foreground transition-colors group-hover:text-brand">
                {sermon.title}
              </span>
              <span className="mt-1.5 block text-pretty text-[13px] leading-relaxed text-muted">
                {sermon.speaker.name},{" "}
                <time dateTime={sermon.date}>{formatDate(sermon.date)}</time>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
