import Link from "next/link";
import { Clock, Download, Play } from "lucide-react";
import { BookCover } from "@/components/books/book-cover";
import { Hero } from "@/components/home/hero";
import { UpcomingHighlights } from "@/components/home/upcoming-highlights";
import { LiveBanner } from "@/components/live/live-now";
import { WatchLiveButtons } from "@/components/live/watch-live-buttons";
import { PlayGlyph } from "@/components/sermons/play-glyph";
import { SermonCard } from "@/components/sermons/sermon-card";
import { SermonVisual } from "@/components/sermons/sermon-visual";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import {
  bookDownloadHref,
  bookFileLabel,
  featuredBook,
  isExternalBookDownload,
  monthLabel,
} from "@/lib/books";
import { getContent } from "@/lib/content";
import { recentSermons, sortEvents, sortSermons } from "@/lib/content-utils";
import { formatDate, formatDuration } from "@/lib/utils";

// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { sermons, events, settings, books } = await getContent();
  const featured = featuredBook(books);
  const featuredHref = featured ? bookDownloadHref(featured) : null;
  const featuredFile = featured ? bookFileLabel(featured) : "";
  const featuredExternal = featured ? isExternalBookDownload(featured) : false;
  const sorted = sortSermons(sermons);
  const latest = sorted[0] ?? null;
  const recent = latest
    ? recentSermons(sermons, 3, latest.slug)
    : recentSermons(sermons, 3);
  const upcoming = sortEvents(events.dated).slice(0, 3);

  const address = settings.address;
  const live = {
    services: settings.services,
    forceLive: settings.live.forceLive,
    links: settings.live.links,
  };

  return (
    <>
      {/* Hero sits beneath the floating navbar; the announcement strip sits above it */}
      <div className="-mt-[68px] sm:-mt-[72px]">
        <Hero
          latest={latest ? { slug: latest.slug, title: latest.title } : null}
          services={settings.services}
          address={address}
        />
      </div>

      {/* Latest sermon */}
      {latest ? (
        <section
          aria-labelledby="latest-sermon-title"
          className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 md:px-8 md:pt-16 lg:pt-20"
        >
          <div className="mb-5 empty:hidden md:mb-6">
            <LiveBanner {...live} />
          </div>

          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10 xl:gap-14">
            <Link
              href={`/sermons/${latest.slug}`}
              className="group relative block overflow-hidden rounded-[22px] bg-white shadow-lift ring-1 ring-black/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background lg:order-2 lg:col-span-7 lg:rounded-3xl"
            >
              <div className="relative aspect-[16/11] overflow-hidden sm:aspect-[16/9] lg:aspect-[16/11]">
                <SermonVisual sermon={latest} eager />
                <span className="absolute inset-0 hidden items-center justify-center md:flex">
                  <PlayGlyph
                    size="lg"
                    className="opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
                </span>
                <span className="sr-only">
                  Watch latest sermon: {latest.title}
                </span>
              </div>
            </Link>

            <div className="lg:order-1 lg:col-span-5">
              <p className="text-[13px] font-medium text-accent">
                Latest sermon in {latest.series}
              </p>

              <h2
                id="latest-sermon-title"
                className="mt-2 text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-[2.5rem] lg:text-[2.6rem] lg:leading-[1.04] xl:text-[3.1rem]"
              >
                {latest.title}
              </h2>

              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-muted md:mt-4">
                <span className="font-medium text-foreground">
                  {latest.speaker.name}
                </span>
                <time dateTime={latest.date}>{formatDate(latest.date)}</time>
                <span>{formatDuration(latest.durationMinutes)}</span>
                {latest.scripture ? <span>{latest.scripture}</span> : null}
              </p>

              <p className="mt-4 hidden max-w-md text-pretty text-[15px] leading-relaxed text-muted md:block lg:max-w-none xl:max-w-md">
                {latest.description}
              </p>

              <div className="mt-5 flex items-center gap-2.5 md:mt-7 md:gap-3">
                <Button
                  href={`/sermons/${latest.slug}`}
                  size="lg"
                  className="h-12 flex-1 px-5 text-[15px] sm:flex-none md:px-6 md:text-base"
                >
                  <Play aria-hidden="true" className="size-[18px] fill-current" />
                  Watch Now
                </Button>
                <Button
                  href="/sermons"
                  variant="secondary"
                  size="lg"
                  className="h-12 px-4 text-[15px] md:px-5 md:text-base"
                >
                  All sermons
                </Button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Upcoming highlights */}
      {upcoming.length > 0 ? (
        <section
          aria-labelledby="this-week-title"
          className="mx-auto mt-14 max-w-6xl px-4 sm:px-6 md:mt-20 md:px-8 lg:mt-24"
        >
          <SectionHeading
            id="this-week-title"
            title="Upcoming highlights"
            action={
              <Link
                href="/community/events"
                className="rounded-full px-1 py-1 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                All events
              </Link>
            }
          />
          <div className="mt-5 md:mt-6">
            <UpcomingHighlights events={upcoming} />
          </div>
        </section>
      ) : null}

      {/* Recent messages */}
      {recent.length > 0 ? (
        <section
          aria-labelledby="recent-title"
          className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 md:mt-24 md:px-8 lg:mt-28"
        >
          <SectionHeading
            id="recent-title"
            title="Recent messages"
            action={
              <Link
                href="/sermons"
                className="rounded-full px-1 py-1 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                All sermons
              </Link>
            }
          />
          <div className="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:mt-8 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:gap-7">
            {recent.map((sermon) => (
              <SermonCard
                key={sermon.slug}
                sermon={sermon}
                className="w-[82%] shrink-0 snap-start sm:w-[58%] md:w-auto"
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Book of the month */}
      {featured ? (
        <section
          aria-labelledby="book-title"
          className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 md:mt-24 md:px-8 lg:mt-28"
        >
          <SectionHeading
            id="book-title"
            title="Book of the month"
            action={
              <Link
                href="/community/books"
                className="rounded-full px-1 py-1 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                All books
              </Link>
            }
          />
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:gap-8 md:mt-8">
            <Link
              href="/community/books"
              aria-label={`Books: ${featured.title}`}
              className="w-[120px] shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:w-[150px]"
            >
              <BookCover book={featured} />
            </Link>
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-accent">
                {monthLabel(featured.month)} {featured.year}
              </p>
              <h3 className="mt-1.5 text-balance text-[1.625rem] font-semibold leading-[1.12] tracking-[-0.025em] text-foreground md:text-[2rem]">
                {featured.title}
              </h3>
              <p className="mt-1.5 text-[15px] font-medium text-muted">
                {featured.author}
              </p>
              {featured.description ? (
                <p className="mt-3 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
                  {featured.description}
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {featuredHref ? (
                  <a
                    href={featuredHref}
                    {...(featuredExternal
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : { download: true })}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-cta px-5 text-[15px] font-medium text-cta-foreground shadow-soft transition-[background-color,transform] duration-200 hover:bg-cta-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Download aria-hidden="true" className="size-4" />
                    Download
                  </a>
                ) : null}
                {featuredFile ? (
                  <span className="text-[13px] text-subtle">{featuredFile}</span>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Service times + Watch Live */}
      <section
        id="watch-live"
        aria-labelledby="gather-title"
        className="mx-auto mt-16 max-w-6xl scroll-mt-24 px-4 sm:px-6 md:mt-24 md:px-8 lg:mt-28"
      >
        <SectionHeading id="gather-title" title="Worship with us this week" />
        <div className="mt-6 grid gap-8 md:mt-8 lg:grid-cols-12 lg:gap-10">
          {/* Service times — plain editorial block, no card */}
          <div className="lg:col-span-6">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
              <Clock aria-hidden="true" className="size-4 text-muted" />
              Service times
            </h3>
            <ul className="mt-3 border-t border-border">
              {settings.services.map((service) => (
                <li
                  key={`${service.name}-${service.day}`}
                  className="border-b border-border py-4"
                >
                  <p className="text-[13px] font-medium text-muted">
                    {service.day}
                  </p>
                  <p className="mt-1 text-pretty text-[1.125rem] font-semibold leading-snug tracking-[-0.02em] text-foreground md:text-[1.1875rem]">
                    {service.name}
                  </p>
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[15px] text-muted">
                    <span className="font-medium tabular-nums text-foreground">
                      {service.time}
                    </span>
                    {service.note ? <span>{service.note}</span> : null}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">
              {address.street}, {address.area}
            </p>
            <div className="mt-5">
              <Button href="/visit" variant="secondary" size="md">
                Plan your first visit
              </Button>
            </div>
          </div>

          {/* Watch live panel */}
          <div className="relative isolate overflow-hidden rounded-3xl bg-[#171160] p-5 text-white shadow-lift sm:p-7 md:p-8 lg:col-span-6 dark:bg-[#151049] dark:ring-1 dark:ring-white/10">
            <h3 className="text-balance text-[1.5rem] font-semibold leading-[1.12] tracking-[-0.025em] md:text-[1.65rem]">
              Watch or listen live
            </h3>
            <p className="mt-3 max-w-md text-pretty text-[15px] leading-relaxed text-white/70">
              Every service is streamed live. When a service is on, a live
              banner appears on this page. Otherwise, use the links below to
              join in on YouTube or Facebook, or listen on Mixlr.
            </p>

            {settings.live.links.length > 0 ? (
              <div className="mt-6">
                <WatchLiveButtons links={settings.live.links} />
              </div>
            ) : (
              <p className="mt-6 text-sm text-white/60">
                Live links are being updated. Please check back soon.
              </p>
            )}

            <p className="mt-4 text-[13px] leading-relaxed text-white/55">
              {settings.services
                .map((s) => `${s.day}s ${s.time.split("–")[0].trim()}`)
                .join(", ")}{" "}
              (Lagos time). Links open in a new tab.
            </p>
          </div>
        </div>
      </section>

      {/* Welcome panel */}
      <section
        aria-labelledby="belong-title"
        className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 md:mt-24 md:px-8 lg:mt-28"
      >
        <div className="relative isolate overflow-hidden rounded-3xl bg-[#171160] text-white shadow-lift dark:bg-[#151049] dark:ring-1 dark:ring-white/10">
          <div className="grid gap-8 p-6 sm:p-10 md:grid-cols-2 md:gap-12 md:p-14">
            <div className="flex flex-col justify-center">
              <h2
                id="belong-title"
                className="text-balance text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.03em] md:text-[2.3rem]"
              >
                Come as you are.
                <br />
                There is a place for you.
              </h2>
              <p className="mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-white/70">
                Whether you have followed Jesus for decades or are simply
                curious, you are welcome at Mount Zion Assembly. Join us this
                Sunday. There is no dress code and no pressure, just a warm room
                and good news.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Button href="/visit" variant="inverse" size="md">
                  Plan your visit
                </Button>
                <Button
                  href={settings.whatsapp.url}
                  external
                  variant="inverse-outline"
                  size="md"
                  className="h-auto min-h-11 whitespace-normal px-4 py-2.5 text-center leading-snug"
                >
                  <WhatsAppIcon className="size-4 shrink-0" />
                  Join our WhatsApp community
                </Button>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-5 rounded-2xl bg-white/[0.06] p-5 sm:p-6 md:p-7">
              <div>
                <h3 className="text-[15px] font-semibold">Our address</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/75">
                  {address.street}
                  <br />
                  {address.area}, {address.city}
                </p>
              </div>
              <ul>
                {settings.services.map((service) => (
                  <li
                    key={`${service.name}-${service.day}`}
                    className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3 text-sm first:border-t first:border-white/10 last:border-0 last:pb-0"
                  >
                    <span className="min-w-0">
                      <span className="block text-white/85">{service.name}</span>
                      <span className="mt-0.5 block text-[12px] text-white/50">
                        {service.day}
                      </span>
                    </span>
                    <span className="whitespace-nowrap font-medium tabular-nums">
                      {service.time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
