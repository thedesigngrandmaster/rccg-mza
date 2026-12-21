"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  ArrowDownWideNarrow,
  CalendarDays,
  ChevronDown,
  Search,
  SearchX,
  X,
} from "lucide-react";
import type { Sermon } from "@/types";
import type { SeriesInfo } from "@/data/sermons";
import { cn } from "@/lib/utils";
import { SermonCard } from "./sermon-card";

const ALL = "All";
type SortOrder = "newest" | "oldest";

function FilterSelect({
  icon: Icon,
  label,
  value,
  options,
  onChange,
  active = false,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  active?: boolean;
}) {
  return (
    <div className="relative min-w-0">
      <label className="sr-only" htmlFor={`filter-${label}`}>
        {label}
      </label>
      <Icon
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2",
          active ? "text-brand" : "text-subtle",
        )}
      />
      <select
        id={`filter-${label}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-10 w-full cursor-pointer appearance-none rounded-full border bg-surface pl-9 pr-9 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          active
            ? "border-brand text-brand"
            : "border-border text-muted hover:border-border-strong hover:text-foreground",
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2",
          active ? "text-brand" : "text-subtle",
        )}
      />
    </div>
  );
}

export function SermonExplorer({
  sermons,
  seriesCatalog,
}: {
  sermons: Sermon[];
  seriesCatalog: SeriesInfo[];
}) {
  const [query, setQuery] = useState("");
  const [series, setSeries] = useState(ALL);
  const [year, setYear] = useState(ALL);
  const [sort, setSort] = useState<SortOrder>("newest");
  const deferredQuery = useDeferredValue(query);

  const years = useMemo(
    () =>
      Array.from(new Set(sermons.map((s) => s.date.slice(0, 4)))).sort((a, b) =>
        b.localeCompare(a),
      ),
    [sermons],
  );

  const upcomingSeries = useMemo(
    () =>
      new Set(
        seriesCatalog
          .filter((info) => !sermons.some((s) => s.series === info.name))
          .map((info) => info.name),
      ),
    [sermons, seriesCatalog],
  );

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const list = sermons.filter((sermon) => {
      if (series !== ALL && sermon.series !== series) return false;
      if (year !== ALL && !sermon.date.startsWith(year)) return false;
      if (!q) return true;
      const haystack = [
        sermon.title,
        sermon.speaker.name,
        sermon.series,
        sermon.topic,
        sermon.scripture,
        sermon.description,
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((word) => haystack.includes(word));
    });
    return [...list].sort((a, b) =>
      sort === "newest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date),
    );
  }, [deferredQuery, series, year, sort, sermons]);

  const selectedUpcoming =
    series !== ALL && upcomingSeries.has(series)
      ? seriesCatalog.find((info) => info.name === series)
      : undefined;

  const hasFilters = query !== "" || series !== ALL || year !== ALL || sort !== "newest";

  const clearAll = () => {
    setQuery("");
    setSeries(ALL);
    setYear(ALL);
    setSort("newest");
  };

  return (
    <div>
      <h2 className="sr-only">Search and filter sermons</h2>

      {/* Search */}
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-subtle"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, speaker, or scripture…"
          aria-label="Search sermons"
          enterKeyHint="search"
          autoComplete="off"
          className="h-13 w-full rounded-2xl border border-border bg-surface pl-11 pr-11 text-[15px] text-foreground shadow-soft outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-subtle focus:border-brand focus:ring-4 focus:ring-brand/10 [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </div>

      {/* Series chips */}
      <div
        className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:px-0"
        role="group"
        aria-label="Filter by series"
      >
        {[ALL, ...seriesCatalog.map((info) => info.name)].map((item) => {
          const active = series === item;
          const isUpcoming = item !== ALL && upcomingSeries.has(item);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => setSeries(item)}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                active
                  ? "bg-cta text-cta-foreground"
                  : "border border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
              )}
            >
              {item === ALL ? "All series" : item}
              {isUpcoming ? (
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[11px] font-medium",
                    active ? "bg-white/15 text-cta-foreground" : "bg-accent-soft text-accent",
                  )}
                >
                  Soon
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Date controls */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:flex sm:flex-none">
          <FilterSelect
            icon={ArrowDownWideNarrow}
            label="Sort by date"
            value={sort}
            onChange={(value) => setSort(value as SortOrder)}
            options={[
              { value: "newest", label: "Newest first" },
              { value: "oldest", label: "Oldest first" },
            ]}
          />
          <FilterSelect
            icon={CalendarDays}
            label="Filter by year"
            value={year}
            onChange={setYear}
            active={year !== ALL}
            options={[
              { value: ALL, label: "All dates" },
              ...years.map((y) => ({ value: y, label: y })),
            ]}
          />
        </div>
        {hasFilters ? (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-4" />
            Clear filters
          </button>
        ) : null}
      </div>

      {/* Result count */}
      <p role="status" aria-live="polite" className="mt-7 text-sm text-muted">
        {filtered.length === sermons.length ? (
          <>
            Showing all <span className="tabular-nums">{sermons.length}</span> sermons
          </>
        ) : (
          <>
            Showing{" "}
            <span className="font-medium tabular-nums text-foreground">
              {filtered.length}
            </span>{" "}
            of <span className="tabular-nums">{sermons.length}</span> sermons
          </>
        )}
      </p>

      {/* Grid or empty states */}
      {filtered.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-11">
          {filtered.map((sermon, index) => (
            <div
              key={sermon.slug}
              className="animate-rise"
              style={{ animationDelay: `${Math.min(index, 8) * 28}ms` }}
            >
              <SermonCard sermon={sermon} />
            </div>
          ))}
        </div>
      ) : selectedUpcoming ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border-strong bg-surface/60 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <CalendarDays aria-hidden="true" className="size-6" />
          </span>
          <h3 className="mt-5 text-lg font-semibold tracking-[-0.02em] text-foreground">
            {selectedUpcoming.name} starts soon
          </h3>
          <p className="mt-1.5 max-w-md text-pretty text-sm leading-relaxed text-muted">
            {selectedUpcoming.description} The first message will appear here as
            soon as it is published.
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-5 inline-flex h-10 items-center rounded-full bg-cta px-5 text-sm font-medium text-cta-foreground transition hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Browse all sermons
          </button>
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border-strong bg-surface/60 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-surface-muted text-muted">
            <SearchX aria-hidden="true" className="size-6" />
          </span>
          <h3 className="mt-5 text-lg font-semibold tracking-[-0.02em] text-foreground">
            No sermons match that search
          </h3>
          <p className="mt-1.5 max-w-sm text-pretty text-sm leading-relaxed text-muted">
            Try a different title, speaker, or scripture — or clear the filters
            to see the whole archive.
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-5 inline-flex h-10 items-center rounded-full bg-cta px-5 text-sm font-medium text-cta-foreground transition hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Clear search &amp; filters
          </button>
        </div>
      )}
    </div>
  );
}
