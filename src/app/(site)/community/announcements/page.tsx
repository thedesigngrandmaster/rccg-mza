import type { Metadata } from "next";
import Link from "next/link";
import { CommunityTabs } from "@/components/community/community-tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { getContent } from "@/lib/content";
import { formatDate } from "@/lib/utils";

// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Announcements",
  description:
    "Church-wide announcements and notices from Mount Zion Assembly (RCCG), Surulere, Lagos.",
  alternates: { canonical: "/community/announcements" },
};

export default async function CommunityAnnouncementsPage() {
  const { announcements, settings } = await getContent();
  const ordered = [...announcements].sort(
    (a, b) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      b.date.localeCompare(a.date),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-12">
      <header className="max-w-2xl">
        <h1 className="text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.75rem]">
          Announcements
        </h1>
        <p className="mt-3.5 text-pretty text-[15px] leading-relaxed text-muted md:text-base">
          Everything happening in the life of our parish: notices, programs,
          and reminders for the week ahead.
        </p>
        <div className="mt-6">
          <CommunityTabs />
        </div>
      </header>

      <div className="mt-8 grid md:mt-10 lg:grid-cols-12 lg:gap-12">
        {/* List */}
        <div className="min-w-0 lg:col-span-8">
          <h2 className="sr-only">Latest announcements</h2>
          {ordered.length > 0 ? (
            <ol className="border-t border-border">
              {ordered.map((item) => (
                <li key={item.id} className="border-b border-border py-6">
                  <article>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      {item.pinned ? <Badge variant="accent">Pinned</Badge> : null}
                      <span className="text-[13px] font-medium text-muted">
                        {item.category}
                      </span>
                      <time
                        dateTime={item.date}
                        className="ml-auto text-[13px] text-subtle"
                      >
                        {formatDate(item.date)}
                      </time>
                    </div>
                    <h3 className="mt-2.5 text-balance text-[1.1875rem] font-semibold leading-snug tracking-[-0.02em] text-foreground md:text-[1.3125rem]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-pretty text-[15px] leading-[1.75] text-muted">
                      {item.body}
                    </p>
                  </article>
                </li>
              ))}
            </ol>
          ) : (
            <p className="border-t border-border pt-6 text-pretty text-[15px] leading-relaxed text-muted">
              No announcements right now. Check back soon, or join our WhatsApp
              community for updates.
            </p>
          )}
        </div>

        {/* Aside */}
        <aside className="mt-10 min-w-0 lg:col-span-4 lg:mt-0">
          <div className="space-y-8 lg:sticky lg:top-24">
            <div className="border-t border-border pt-5">
              <h2 className="text-[15px] font-semibold text-foreground">
                Updates on WhatsApp
              </h2>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">
                Prayer points, reminders, and last-minute changes are shared in
                our WhatsApp community.
              </p>
              <Button
                href={settings.whatsapp.url}
                external
                variant="whatsapp"
                size="md"
                className="mt-4 h-auto min-h-11 w-full whitespace-normal px-4 py-2.5 text-center leading-snug"
              >
                <WhatsAppIcon className="size-[18px] shrink-0" />
                Join our WhatsApp community
              </Button>
            </div>

            {settings.services.length > 0 ? (
              <div className="border-t border-border pt-5">
                <h2 className="text-[15px] font-semibold text-foreground">
                  Service times
                </h2>
                <ul className="mt-3">
                  {settings.services.map((service) => (
                    <li
                      key={`${service.name}-${service.day}`}
                      className="flex items-baseline justify-between gap-4 border-b border-border py-3 text-sm last:border-0 last:pb-0"
                    >
                      <span className="min-w-0">
                        <span className="block text-foreground">
                          {service.name}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] text-muted">
                          {service.day}
                        </span>
                      </span>
                      <span className="whitespace-nowrap font-medium tabular-nums text-foreground">
                        {service.time}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/community/events"
                  className="mt-4 inline-flex rounded text-sm font-medium text-brand transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  See all events
                </Link>
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
