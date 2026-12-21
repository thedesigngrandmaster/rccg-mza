import Link from "next/link";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import type { DatedEvent } from "@/data/events";
import { Badge } from "@/components/ui/badge";
import { getDateParts } from "@/lib/utils";

/**
 * Homepage "Upcoming highlights": a plain divided list (no enclosing card).
 * Each row links to the event's full entry on /community/events.
 */
export function UpcomingHighlights({ events }: { events: DatedEvent[] }) {
  return (
    <ol className="border-y border-border">
      {events.map((event, index) => {
        const d = getDateParts(event.date);
        return (
          <li
            key={event.id}
            className="border-b border-border last:border-b-0"
          >
            <Link
              href={`/community/events#${event.id}`}
              className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 py-5 transition-colors duration-200 hover:bg-surface/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-7 sm:py-6"
            >
              {/* Typographic date rail */}
              <div className="flex w-12 flex-col items-center justify-center self-stretch border-r border-border pr-3 text-center sm:w-[4.75rem] sm:pr-5 md:w-24 md:pr-6">
                <span className="text-[12px] font-medium text-muted">
                  {d.month}
                </span>
                <span className="mt-1 text-[2rem] font-semibold leading-none tracking-[-0.04em] tabular-nums text-foreground sm:text-[2.5rem] md:text-[2.75rem]">
                  {d.day}
                </span>
                <span className="mt-1.5 text-[11.5px] font-medium text-subtle">
                  {d.weekday}
                </span>
              </div>

              {/* Details */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <Badge
                    variant={event.category === "Special" ? "accent" : "neutral"}
                  >
                    {event.category}
                  </Badge>
                  {index === 0 ? (
                    <span className="text-[12.5px] font-medium text-accent">
                      Up next
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-2 text-pretty text-[1.0625rem] font-semibold leading-snug tracking-[-0.02em] text-foreground transition-colors duration-200 group-hover:text-brand sm:text-lg md:text-[1.3125rem]">
                  {event.title}
                </h3>

                <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted md:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock aria-hidden="true" className="size-3.5 shrink-0 text-subtle" />
                    <time dateTime={`${event.date}T09:00`}>{event.time}</time>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-subtle" />
                    {event.location}
                  </span>
                </p>

                <p className="mt-2 line-clamp-2 max-w-2xl text-pretty text-sm leading-relaxed text-muted md:mt-2.5">
                  {event.description}
                </p>
              </div>

              <ArrowUpRight
                aria-hidden="true"
                className="hidden size-[18px] shrink-0 text-subtle transition-[transform,color] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground sm:block"
              />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
