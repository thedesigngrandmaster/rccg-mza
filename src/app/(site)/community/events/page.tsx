import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { CommunityTabs } from "@/components/community/community-tabs";
import { EventCard } from "@/components/events/event-card";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { getContent } from "@/lib/content";
import { formatAddress, sortEvents } from "@/lib/content-utils";

// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Upcoming events and weekly gatherings at Mount Zion Assembly (RCCG), Surulere, Lagos. Sunday Worship, Digging Deep & Faith Clinic, Youth Sunday, Food-For-All Sunday, and more.",
  alternates: { canonical: "/community/events" },
};

export default async function CommunityEventsPage() {
  const { events, settings } = await getContent();
  const datedEvents = sortEvents(events.dated);
  const regularEvents = events.regular;
  const address = settings.address;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-12">
      <header className="max-w-2xl">
        <h1 className="text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.75rem]">
          Events
        </h1>
        <p className="mt-3.5 text-pretty text-[15px] leading-relaxed text-muted md:text-base">
          From Sunday worship to Food-For-All Sunday, there is always a place
          for you in the life of our parish. Here is what is coming up.
        </p>
        <div className="mt-6">
          <CommunityTabs />
        </div>
      </header>

      {/* Weekly services */}
      {settings.services.length > 0 ? (
        <section aria-label="Weekly services" className="mt-10 md:mt-12">
          <h2 className="text-[1.25rem] font-semibold tracking-[-0.02em] text-foreground md:text-[1.375rem]">
            Every week
          </h2>
          <div className="mt-4 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {settings.services.map((service) => (
              <div
                key={`${service.name}-${service.day}`}
                className="border-t border-border pt-4"
              >
                <p className="text-[13px] font-medium text-muted">
                  {service.day}
                </p>
                <p className="mt-1 text-[1.0625rem] font-semibold tracking-[-0.015em] text-foreground md:text-lg">
                  {service.name}
                </p>
                <p className="mt-1 text-[15px] text-muted">
                  <span className="tabular-nums text-foreground">
                    {service.time}
                  </span>
                  {service.note ? `, ${service.note}` : ""}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 flex items-start gap-2">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-subtle"
            />
            <span className="text-sm text-muted">
              All services hold at {formatAddress(address)}.
            </span>
          </p>
        </section>
      ) : null}

      {/* Dated events */}
      <section aria-labelledby="upcoming-heading" className="mt-12 md:mt-16">
        <SectionHeading id="upcoming-heading" title="Upcoming events" />
        {datedEvents.length > 0 ? (
          <div className="mt-5 grid gap-4 md:mt-6 md:grid-cols-2 md:gap-5">
            {datedEvents.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                featured={event.featured ?? index === 0}
                showDescription
                className={index === 0 ? "md:col-span-2" : undefined}
              />
            ))}
          </div>
        ) : (
          <p className="mt-5 text-pretty text-[15px] leading-relaxed text-muted">
            No special events are scheduled right now. Our weekly gatherings
            above run every week, and new events are announced in our WhatsApp
            community.
          </p>
        )}
      </section>

      {/* Regular events */}
      {regularEvents.length > 0 ? (
        <section aria-labelledby="regular-heading" className="mt-14 md:mt-20">
          <SectionHeading
            id="regular-heading"
            title="Regular gatherings"
            description="Beyond Sunday worship, these are the gatherings that shape our months together."
          />
          <div className="mt-5 grid gap-x-8 gap-y-7 sm:grid-cols-2 md:mt-6 lg:grid-cols-3">
            {regularEvents.map((item) => (
              <article key={item.name} className="border-t border-border pt-4">
                <p className="text-[13px] font-medium text-accent">
                  {item.cadence || "Regular"}
                </p>
                <h3 className="mt-1 text-[1.0625rem] font-semibold tracking-[-0.015em] text-foreground md:text-lg">
                  {item.name}
                </h3>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
              Dates can shift and special programs are added through the year.
              Join our WhatsApp community to hear first.
            </p>
            <Button
              href={settings.whatsapp.url}
              external
              variant="whatsapp"
              size="md"
              className="w-fit shrink-0"
            >
              <WhatsAppIcon className="size-4" />
              Join the community
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
