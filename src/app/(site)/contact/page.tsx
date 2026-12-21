import type { Metadata } from "next";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { getContent } from "@/lib/content";
import { mapsUrlFor } from "@/lib/content-utils";

// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Find Mount Zion Assembly (RCCG) at 38 Ehi Street, Ijeshatedo, Surulere, Lagos 101282. Service times and our WhatsApp community link.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { settings } = await getContent();
  const { services, address, whatsapp } = settings;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-12">
      <header className="max-w-2xl">
        <h1 className="text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.75rem]">
          We&apos;d love to hear from you
        </h1>
        <p className="mt-3.5 text-pretty text-[15px] leading-relaxed text-muted md:text-base">
          Have a question, a prayer request, or planning your first visit? Here
          is how to find us and reach the church family.
        </p>
      </header>

      <div className="mt-10 grid gap-x-14 gap-y-10 lg:grid-cols-12">
        {/* Address + service times */}
        <section aria-labelledby="visit-us-title" className="lg:col-span-7">
          <div className="border-t border-border pt-6">
            <h2
              id="visit-us-title"
              className="flex items-center gap-2 text-[1.375rem] font-semibold tracking-[-0.02em] text-foreground md:text-[1.5rem]"
            >
              <MapPin aria-hidden="true" className="size-5 text-muted" />
              Address and directions
            </h2>
            <address className="mt-3 text-pretty text-[17px] not-italic leading-relaxed text-muted">
              {address.street}
              <br />
              {address.area}
              <br />
              {address.city}, {address.country}
            </address>
            <div className="mt-5">
              <Button
                href={mapsUrlFor(address)}
                external
                variant="secondary"
                size="md"
              >
                Get directions
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>

          {services.length > 0 ? (
            <div className="mt-10 border-t border-border pt-6">
              <h3 className="text-[1.375rem] font-semibold tracking-[-0.02em] text-foreground md:text-[1.5rem]">
                Service times
              </h3>
              <ul className="mt-3">
                {services.map((service) => (
                  <li
                    key={`${service.name}-${service.day}`}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-4 last:border-0 last:pb-0"
                  >
                    <span>
                      <span className="block text-[15px] font-medium text-foreground md:text-base">
                        {service.name}
                      </span>
                      <span className="mt-0.5 block text-[13.5px] text-muted">
                        {service.day}
                        {service.note ? `, ${service.note}` : ""}
                      </span>
                    </span>
                    <span className="whitespace-nowrap text-[15px] font-medium tabular-nums text-foreground md:text-base">
                      {service.time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {/* WhatsApp + in person */}
        <div className="flex flex-col gap-10 lg:col-span-5">
          <section
            aria-labelledby="whatsapp-title"
            className="border-t border-border pt-6"
          >
            <h2
              id="whatsapp-title"
              className="flex items-center gap-2 text-[1.375rem] font-semibold tracking-[-0.02em] text-foreground md:text-[1.5rem]"
            >
              <WhatsAppIcon className="size-5 text-green" />
              WhatsApp community
            </h2>
            <p className="mt-3 text-pretty text-[15px] leading-relaxed text-muted">
              The quickest way to reach us. Get announcements, prayer points,
              and service updates, or send a prayer request, right on your
              phone.
            </p>
            <Button
              href={whatsapp.url}
              external
              variant="whatsapp"
              size="lg"
              className="mt-5 h-auto min-h-12 w-full whitespace-normal px-5 py-3 text-center leading-snug"
            >
              <WhatsAppIcon className="size-[18px] shrink-0" />
              Join on WhatsApp
            </Button>
            <p className="mt-3 text-[13px] leading-relaxed text-subtle">
              Opens WhatsApp in a new tab. Everyone is welcome.
            </p>
          </section>

          <section
            aria-labelledby="in-person-title"
            className="border-t border-border pt-6"
          >
            <h2
              id="in-person-title"
              className="text-[1.375rem] font-semibold tracking-[-0.02em] text-foreground md:text-[1.5rem]"
            >
              Prefer to speak in person?
            </h2>
            <p className="mt-3 text-pretty text-[15px] leading-relaxed text-muted">
              Our pastors and welcome team are glad to meet you after any
              service. No appointment is needed, and if you are new, this is
              the best place to start.
            </p>
            <div className="mt-5">
              <Button href="/visit" variant="secondary" size="md">
                I&apos;m new here
              </Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
