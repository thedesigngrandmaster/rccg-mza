import type { Metadata } from "next";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { getContent } from "@/lib/content";
import { formatAddress, mapsUrlFor } from "@/lib/content-utils";

// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Plan your visit",
  description:
    "First time at Mount Zion Assembly (RCCG)? Here is what to expect, our service times, address in Surulere, Lagos, and how to join our WhatsApp community.",
  alternates: { canonical: "/visit" },
};

const expectations = [
  {
    title: "A warm welcome",
    body: "Our welcome team will meet you at the entrance, help you find a seat, and answer any questions. There is no pressure.",
  },
  {
    title: "Worship and the Word",
    body: "Expect heartfelt praise, prayer, and a clear, practical message from the Bible that speaks to everyday life.",
  },
  {
    title: "Children and families",
    body: "Children are welcome. Our children's church meets during Sunday worship with safe, caring teachers.",
  },
  {
    title: "Come as you are",
    body: "There is no dress code. Some of us wear our Sunday best, others come just as they are. Both are at home here.",
  },
];

const questions = [
  {
    q: "How long is a service?",
    a: "Sunday worship usually lasts about two hours, and our Tuesday Digging Deep and Faith Clinic lasts around ninety minutes. Check the service times below for this week.",
  },
  {
    q: "Where do I park or find the entrance?",
    a: "Look out for our welcome team at the main entrance. They will point you to parking and seating, and directions are one tap away below.",
  },
  {
    q: "Will I be asked to give?",
    a: "Giving is voluntary and private. You are our guest, and there is no obligation to give anything.",
  },
];

export default async function VisitPage() {
  const { settings } = await getContent();
  const { services, address, whatsapp } = settings;
  const mapsUrl = mapsUrlFor(address);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-12">
      <header className="max-w-2xl">
        <h1 className="text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.75rem]">
          You&apos;re welcome at Mount Zion Assembly
        </h1>
        <p className="mt-3.5 text-pretty text-[15px] leading-relaxed text-muted md:text-base">
          Whether you are new to Lagos, new to faith, or simply looking for a
          church family, come as you are. Here is everything you need to know
          before your first visit.
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button
            href={whatsapp.url}
            external
            variant="whatsapp"
            size="md"
            className="h-auto min-h-11 max-w-full whitespace-normal px-5 py-2.5 text-center leading-snug"
          >
            <WhatsAppIcon className="size-[18px] shrink-0" />
            Join our WhatsApp community
          </Button>
          <Button href={mapsUrl} external variant="secondary" size="md">
            Get directions
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </header>

      {/* What to expect */}
      <section aria-labelledby="expect-title" className="mt-12 md:mt-16">
        <SectionHeading
          id="expect-title"
          title="What to expect on your first visit"
        />
        <div className="mt-5 grid gap-x-10 gap-y-7 sm:grid-cols-2 md:mt-6">
          {expectations.map((item) => (
            <div key={item.title} className="border-t border-border pt-4">
              <h3 className="text-[1.0625rem] font-semibold tracking-[-0.015em] text-foreground md:text-lg">
                {item.title}
              </h3>
              <p className="mt-2 text-pretty text-[15px] leading-relaxed text-muted">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* When & where */}
      <section aria-labelledby="when-title" className="mt-12 md:mt-16">
        <SectionHeading
          id="when-title"
          title="Service times and address"
        />
        <div className="mt-5 grid border-y border-border md:mt-6 lg:grid-cols-2">
          <div className="py-6 lg:pr-10">
            <ul>
              {services.map((service) => (
                <li
                  key={`${service.name}-${service.day}`}
                  className="border-b border-border py-4 first:pt-0 last:border-0 last:pb-0"
                >
                  <p className="text-[13px] font-medium text-muted">
                    {service.day}
                  </p>
                  <p className="mt-1 text-[1.125rem] font-semibold leading-snug tracking-[-0.02em] text-foreground md:text-[1.1875rem]">
                    {service.name}
                  </p>
                  <p className="mt-1 text-[15px] text-muted">
                    <span className="font-medium tabular-nums text-foreground">
                      {service.time}
                    </span>
                    {service.note ? `, ${service.note}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-border py-6 md:pl-0 lg:border-l lg:border-t-0 lg:pl-10">
            <p className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
              <MapPin aria-hidden="true" className="size-4 text-muted" />
              Our location
            </p>
            <address className="mt-3 text-pretty text-[1.375rem] font-semibold not-italic leading-snug tracking-[-0.02em] text-foreground md:text-[1.5rem]">
              {address.street},
              <br />
              {address.area},
              <br />
              {address.city}
            </address>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {formatAddress(address)}
            </p>
            <div className="mt-5">
              <Button href={mapsUrl} external variant="secondary" size="md">
                Open in Google Maps
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Common questions */}
      <section aria-labelledby="questions-title" className="mt-12 md:mt-16">
        <SectionHeading id="questions-title" title="Common questions" />
        <dl className="mt-5 grid gap-x-8 gap-y-7 md:mt-6 lg:grid-cols-3">
          {questions.map((item) => (
            <div key={item.q} className="border-t border-border pt-4">
              <dt className="text-[15px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
                {item.q}
              </dt>
              <dd className="mt-2 text-pretty text-[15px] leading-relaxed text-muted">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Final welcome */}
      <section className="relative isolate mt-12 overflow-hidden rounded-3xl bg-[#171160] p-6 text-white shadow-lift sm:p-10 md:mt-16 md:p-12 dark:bg-[#151049] dark:ring-1 dark:ring-white/10">
        <h2 className="max-w-xl text-balance text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[2.2rem]">
          Let us save you a seat this Sunday
        </h2>
        <p className="mt-3 max-w-xl text-pretty text-[15px] leading-relaxed text-white/70">
          Say hello on WhatsApp before you come and our welcome team will look
          out for you at the door.
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button href={whatsapp.url} external variant="inverse" size="md">
            <WhatsAppIcon className="size-[18px]" />
            Say hello on WhatsApp
          </Button>
          <Button href="/contact" variant="inverse-outline" size="md">
            Contact and directions
          </Button>
        </div>
      </section>
    </div>
  );
}
