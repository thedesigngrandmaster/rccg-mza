"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  HeartHandshake,
  Megaphone,
  Plus,
} from "lucide-react";
import { SermonVisual } from "@/components/sermons/sermon-visual";
import { FacebookIcon, YouTubeIcon } from "@/components/ui/social-icons";
import type { SiteContent } from "@/lib/content-types";
import { sortEvents, sortSermons } from "@/lib/content-utils";
import { getLiveStatus } from "@/lib/live";
import { cn, formatDate } from "@/lib/utils";
import type { SermonIntent, TabId } from "./types";
import { cardClass } from "./ui";

function LiveNowPill({
  services,
  forceLive,
}: {
  services: SiteContent["settings"]["services"];
  forceLive: boolean;
}) {
  const [live, setLive] = useState<boolean | null>(null);
  useEffect(() => {
    const update = () => setLive(getLiveStatus(new Date(), services, forceLive).live);
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, [services, forceLive]);

  if (live === null) return null;
  return live ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-live px-2.5 py-1 text-[10.5px] font-medium text-live-foreground">
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-white"
      />
      Live now
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-[10.5px] font-medium text-muted">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-subtle" />
      Offline
    </span>
  );
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function AdminOverview({
  content,
  today,
  onNavigate,
}: {
  content: SiteContent;
  today: string;
  onNavigate: (tab: TabId, intent?: SermonIntent) => void;
}) {
  const sermons = sortSermons(content.sermons);
  const latest = sermons[0];
  const events = sortEvents(content.events.dated);
  const nextEvent = events[0];
  const pinned = content.announcements.find((item) => item.pinned);
  const { giving, settings } = content;

  const stats = [
    {
      label: "Sermons",
      value: String(sermons.length),
      sub: latest ? `Latest: ${latest.title}` : "No sermons yet",
      icon: BookOpen,
      tone: "bg-brand-soft text-brand",
    },
    {
      label: "Upcoming events",
      value: String(events.length),
      sub: nextEvent
        ? `Next: ${formatDate(nextEvent.date)}`
        : "Nothing scheduled yet",
      icon: CalendarDays,
      tone: "bg-accent-soft text-accent",
    },
    {
      label: "Announcements",
      value: String(content.announcements.length),
      sub: pinned ? `Pinned: ${pinned.title}` : "No pinned notice",
      icon: Megaphone,
      tone: "bg-surface-muted text-muted",
    },
    {
      label: "Giving",
      value: giving.configured ? "Published" : "Pending",
      sub: giving.configured
        ? "Bank details are live on /give"
        : "Bank details coming soon",
      icon: HeartHandshake,
      tone: giving.configured
        ? "bg-green-soft text-green"
        : "bg-accent-soft text-accent",
    },
  ];

  return (
    <div>
      {/* Greeting */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.25rem]">
            Welcome back.
          </h1>
          <p className="mt-2 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
            Here is the life of Mount Zion Assembly online today —{" "}
            <span className="font-medium text-foreground">{today}</span>.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("sermons", { type: "new" })}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-cta px-5 text-[15px] font-medium text-cta-foreground shadow-soft transition-[background-color,transform] duration-200 hover:bg-cta-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Plus aria-hidden="true" className="size-[18px]" />
            New sermon
          </button>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground shadow-soft transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            View site
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={cn(cardClass, "p-5")}>
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-medium text-muted">{stat.label}</p>
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl",
                    stat.tone,
                  )}
                >
                  <Icon aria-hidden="true" className="size-[18px]" />
                </span>
              </div>
              <p className="mt-3 text-[1.65rem] font-semibold leading-none tracking-[-0.035em] tabular-nums text-foreground">
                {stat.value}
              </p>
              <p className="mt-2.5 truncate text-[12.5px] text-muted">
                {stat.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main grid */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        {/* Recent sermons */}
        <section className={cn(cardClass, "lg:col-span-7")}>
          <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5">
            <h2 className="text-[15px] font-semibold text-foreground">
              Recent sermons
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("sermons")}
              className="inline-flex items-center gap-1 rounded-full px-1 text-[13px] font-medium text-brand transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Manage all
            </button>
          </div>

          {sermons.length > 0 ? (
            <ul className="divide-y divide-border border-t border-border">
              {sermons.slice(0, 4).map((sermon) => (
                <li key={sermon.slug}>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate("sermons", { type: "edit", slug: sermon.slug })
                    }
                    className="group flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition-colors hover:bg-surface-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <span className="relative block aspect-[16/10] w-[84px] shrink-0 overflow-hidden rounded-lg border border-border bg-white shadow-sm">
                      <SermonVisual sermon={sermon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {sermon.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[12.5px] text-muted">
                        {sermon.speaker.name}, {formatDate(sermon.date)}
                      </span>
                    </span>
                    <span className="hidden shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.1em] text-muted sm:inline-flex">
                      {sermon.series}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="border-t border-border px-5 py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                No sermons published yet
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                Add the first message and it will appear on the homepage,
                archive and its own page.
              </p>
            </div>
          )}

          <div className="border-t border-border p-4">
            <button
              type="button"
              onClick={() => onNavigate("sermons", { type: "new" })}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus aria-hidden="true" className="size-4" />
              New sermon
            </button>
          </div>
        </section>

        {/* Right column */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* This week */}
          <section className={cn(cardClass, "p-5")}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-foreground">
                This week at a glance
              </h2>
              <LiveNowPill
                services={settings.services}
                forceLive={settings.live.forceLive}
              />
            </div>

            <ul className="mt-3">
              {settings.services.map((service) => (
                <li
                  key={`${service.name}-${service.day}`}
                  className="flex items-baseline justify-between gap-4 border-b border-border py-2.5 text-sm first:pt-0 last:border-0 last:pb-0"
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-foreground">
                      {service.name}
                    </span>
                    <span className="text-[12.5px] text-muted">
                      {service.day}
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-[13px] font-medium tabular-nums text-foreground">
                    {service.time}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <a
                href={settings.live.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <YouTubeIcon className="size-4 shrink-0 text-[#d81810]" />
                <span className="min-w-0 flex-1 truncate">
                  {hostOf(settings.live.youtubeUrl)}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-subtle"
                />
              </a>
              <a
                href={settings.live.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <FacebookIcon className="size-4 shrink-0 text-[#1877f2]" />
                <span className="min-w-0 flex-1 truncate">
                  {hostOf(settings.live.facebookUrl)}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-subtle"
                />
              </a>
            </div>

            {settings.live.forceLive ? (
              <p className="mt-3 rounded-xl bg-accent-soft px-3 py-2 text-[12px] leading-relaxed text-accent">
                Force live is ON — the live banner shows on every visit until
                you switch it off.
              </p>
            ) : null}

            <button
              type="button"
              onClick={() => onNavigate("site")}
              className="mt-4 inline-flex items-center gap-1 rounded text-[13px] font-medium text-brand transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Edit service times &amp; live links
            </button>
          </section>

          {/* Homepage announcement */}
          <section className={cn(cardClass, "p-5")}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-foreground">
                Homepage announcement
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("site")}
                className="inline-flex items-center gap-1 rounded-full px-1 text-[13px] font-medium text-brand transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Edit
              </button>
            </div>
            {settings.announcement.text.trim() ? (
              <>
                <div className="mt-3 rounded-xl bg-[#171160] px-4 py-3 text-center text-[12.5px] leading-snug text-white">
                  {settings.announcement.text}
                  <span className="ml-1.5 font-semibold underline decoration-white/45 underline-offset-2">
                    {settings.announcement.linkLabel || "Details"}
                  </span>
                </div>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted">
                  Visible at the very top of the homepage. Visitors who
                  dismissed this message won’t see it again until you change
                  its ID.
                </p>
              </>
            ) : (
              <p className="mt-3 rounded-xl bg-surface-muted px-3.5 py-3 text-[13px] leading-relaxed text-muted">
                No announcement is set, so the bar is hidden on the homepage.
              </p>
            )}
          </section>
        </div>
      </div>

    </div>
  );
}
