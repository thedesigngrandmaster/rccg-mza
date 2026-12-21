import { Clock, MapPin } from "lucide-react";
import type { DatedEvent } from "@/data/events";
import { cn, getDateParts } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function EventCard({
  event,
  featured = false,
  showDescription = true,
  className,
}: {
  event: DatedEvent;
  featured?: boolean;
  showDescription?: boolean;
  className?: string;
}) {
  const d = getDateParts(event.date);
  return (
    <article
      id={event.id}
      className={cn(
        "group relative flex scroll-mt-24 gap-4 rounded-2xl border border-border bg-surface p-4 shadow-soft transition-[border-color,box-shadow,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lift md:gap-5 md:p-5",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="flex w-14 shrink-0 flex-col items-center justify-center self-start rounded-xl bg-brand-soft py-2.5 text-brand md:w-16 md:py-3"
      >
        <span className="text-[11px] font-medium opacity-80">{d.month}</span>
        <span className="text-[1.375rem] font-semibold leading-tight tracking-[-0.03em] tabular-nums md:text-2xl">
          {d.day}
        </span>
        <span className="text-[11px] font-medium opacity-70">{d.weekday}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={event.category === "Special" ? "accent" : "neutral"}>
            {event.category}
          </Badge>
          {featured ? (
            <span className="text-[12.5px] font-medium text-subtle">Up next</span>
          ) : null}
        </div>

        <h3 className="mt-2 text-pretty text-[1.0625rem] font-semibold leading-snug tracking-[-0.02em] text-foreground md:text-lg">
          {event.title}
        </h3>

        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-3.5 text-subtle" />
            <time dateTime={`${event.date}T09:00`}>{event.time}</time>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-3.5 text-subtle" />
            {event.location}
          </span>
        </p>

        {showDescription ? (
          <p
            className={cn(
              "mt-2.5 text-pretty text-sm leading-relaxed text-muted",
              "line-clamp-3 md:line-clamp-none",
              featured && "md:max-w-2xl",
            )}
          >
            {event.description}
          </p>
        ) : null}
      </div>
    </article>
  );
}
