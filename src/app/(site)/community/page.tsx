import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CalendarDays, Megaphone } from "lucide-react";
import { BookCover } from "@/components/books/book-cover";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { getContent } from "@/lib/content";
import { featuredBook, monthLabel } from "@/lib/books";
import { sortEvents } from "@/lib/content-utils";
import { formatDate } from "@/lib/utils";

// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Community",
  description:
    "Life together at Mount Zion Assembly (RCCG), Surulere: upcoming events, regular gatherings, announcements, the youth reading list, and our WhatsApp community.",
  alternates: { canonical: "/community" },
};

export default async function CommunityPage() {
  const { events, announcements, books, settings } = await getContent();
  const featured = featuredBook(books);
  const nextEvent = sortEvents(events.dated)[0];
  const latestAnnouncement = [...announcements].sort(
    (a, b) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      b.date.localeCompare(a.date),
  )[0];
  const regularEvents = events.regular;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-12">
      <header className="max-w-2xl">
        <h1 className="text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.75rem]">
          Life at Mount Zion Assembly
        </h1>
        <p className="mt-3.5 text-pretty text-[15px] leading-relaxed text-muted md:text-base">
          Following Jesus is not a solo journey. Here is what is happening in
          the life of our parish, and how to stay close to the family.
        </p>
      </header>

      {/* Destinations */}
      <div className="mt-8 grid gap-4 md:mt-10 md:grid-cols-3 md:gap-5">
        <Link
          href="/community/events"
          className="group flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-soft transition-[border-color,box-shadow,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background md:p-8"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <CalendarDays aria-hidden="true" className="size-5" />
          </span>
          <h2 className="mt-4 text-[1.5rem] font-semibold tracking-[-0.025em] text-foreground">
            Events
          </h2>
          <p className="mt-2 flex-1 text-pretty text-[15px] leading-relaxed text-muted">
            Weekly services, regular gatherings like Youth Sunday and
            Food-For-All Sunday, and special programs through the year.
          </p>

          {nextEvent ? (
            <div className="mt-6 rounded-xl bg-surface-muted p-4">
              <span className="block text-[12.5px] font-medium text-muted">
                Next event
              </span>
              <span className="mt-1 block text-pretty text-sm font-medium leading-snug text-foreground">
                {nextEvent.title}
              </span>
              <span className="mt-1 block text-[13px] text-muted">
                {formatDate(nextEvent.date)}, {nextEvent.time}
              </span>
            </div>
          ) : null}

          <span className="mt-5 text-sm font-medium text-brand transition-colors group-hover:text-accent">
            View events
          </span>
        </Link>

        <Link
          href="/community/announcements"
          className="group flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-soft transition-[border-color,box-shadow,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background md:p-8"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Megaphone aria-hidden="true" className="size-5" />
          </span>
          <h2 className="mt-4 text-[1.5rem] font-semibold tracking-[-0.025em] text-foreground">
            Announcements
          </h2>
          <p className="mt-2 flex-1 text-pretty text-[15px] leading-relaxed text-muted">
            Church-wide notices, program changes, and everything you need to
            know for the week ahead, all in one place.
          </p>

          {latestAnnouncement ? (
            <div className="mt-6 rounded-xl bg-surface-muted p-4">
              <span className="block text-[12.5px] font-medium text-muted">
                Latest notice, {latestAnnouncement.category}
              </span>
              <span className="mt-1 block text-pretty text-sm font-medium leading-snug text-foreground">
                {latestAnnouncement.title}
              </span>
              <span className="mt-1 block text-[13px] text-muted">
                Posted {formatDate(latestAnnouncement.date)}
              </span>
            </div>
          ) : null}

          <span className="mt-5 text-sm font-medium text-brand transition-colors group-hover:text-accent">
            Read announcements
          </span>
        </Link>

        <Link
          href="/community/books"
          className="group flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-soft transition-[border-color,box-shadow,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background md:p-8"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-green-soft text-green">
            <BookOpen aria-hidden="true" className="size-5" />
          </span>
          <h2 className="mt-4 text-[1.5rem] font-semibold tracking-[-0.025em] text-foreground">
            Books
          </h2>
          <p className="mt-2 flex-1 text-pretty text-[15px] leading-relaxed text-muted">
            One book each month for the youth community, grouped by year and
            month. Download a copy and read along with us.
          </p>

          {featured ? (
            <div className="mt-6 flex items-center gap-3.5 rounded-xl bg-surface-muted p-3.5">
              <BookCover book={featured} className="w-11 shrink-0" />
              <div className="min-w-0">
                <span className="block text-[12.5px] font-medium text-muted">
                  {monthLabel(featured.month)} {featured.year}
                </span>
                <span className="mt-0.5 line-clamp-2 block text-pretty text-sm font-medium leading-snug text-foreground">
                  {featured.title}
                </span>
              </div>
            </div>
          ) : null}

          <span className="mt-5 text-sm font-medium text-brand transition-colors group-hover:text-accent">
            Browse books
          </span>
        </Link>
      </div>

      {/* Regular rhythms */}
      {regularEvents.length > 0 ? (
        <section aria-labelledby="rhythms-title" className="mt-14 md:mt-20">
          <SectionHeading
            id="rhythms-title"
            title="Regular gatherings"
            description="A few of the gatherings that shape our months together."
          />
          <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {regularEvents.map((item) => (
              <li
                key={item.name}
                className="flex flex-wrap items-baseline gap-x-2 border-t border-border pt-3 text-[15px]"
              >
                <span className="font-medium text-foreground">{item.name}</span>
                <span className="text-muted">{item.cadence}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* WhatsApp */}
      <section
        aria-labelledby="connect-title"
        className="mt-12 flex flex-col justify-between gap-6 border-t border-border pt-8 md:mt-16 md:flex-row md:items-center"
      >
        <div className="max-w-xl">
          <h2
            id="connect-title"
            className="text-balance text-[1.5rem] font-semibold leading-tight tracking-[-0.025em] text-foreground md:text-[1.75rem]"
          >
            Get updates on WhatsApp
          </h2>
          <p className="mt-2 text-pretty text-[15px] leading-relaxed text-muted">
            Announcements, prayer points, and service reminders are shared in
            our WhatsApp community first. Everyone is welcome.
          </p>
        </div>
        <Button
          href={settings.whatsapp.url}
          external
          variant="whatsapp"
          size="lg"
          className="h-auto min-h-12 w-full whitespace-normal px-5 py-3 text-center leading-snug sm:w-auto sm:shrink-0"
        >
          <WhatsAppIcon className="size-[18px] shrink-0" />
          Join our WhatsApp community
        </Button>
      </section>
    </div>
  );
}
