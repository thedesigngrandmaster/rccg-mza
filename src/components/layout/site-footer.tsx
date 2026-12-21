import Link from "next/link";
import { Brand } from "@/components/ui/brand";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { siteConfig } from "@/data/site";
import { getContent } from "@/lib/content";
import { formatAddress } from "@/lib/content-utils";

const explore = [
  { href: "/sermons", label: "Sermons" },
  { href: "/community", label: "Community" },
  { href: "/community/events", label: "Events" },
  { href: "/community/announcements", label: "Announcements" },
  { href: "/visit", label: "Plan a visit" },
  { href: "/contact", label: "Contact" },
  { href: "/give", label: "Give" },
];

export async function SiteFooter() {
  const { settings } = await getContent();
  const year = new Date().getFullYear();
  const { address, services, whatsapp } = settings;

  return (
    <footer className="mt-20 border-t border-border pb-28 md:mt-28 lg:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:px-8 md:py-14">
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Brand />
            <p className="mt-4 max-w-xs text-pretty text-sm leading-relaxed text-muted">
              A parish of The Redeemed Christian Church of God in Surulere, Lagos. We gather every Sunday and Tuesday to worship, learn, and serve our city together.
            </p>
            <address className="mt-4 text-sm not-italic leading-relaxed text-subtle">
              {address.street}
              <br />
              {address.area}, {address.city}
            </address>
            <a
              href={whatsapp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground shadow-soft transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <WhatsAppIcon className="size-4 text-green" />
              Join our WhatsApp community
            </a>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-foreground">Explore</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 md:grid-cols-1">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rounded text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold text-foreground">Gather with us</h2>
            <ul className="mt-4 space-y-3">
              {services.map((service) => (
                <li
                  key={`${service.name}-${service.day}`}
                  className="flex items-baseline justify-between gap-4 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block text-muted">{service.name}</span>
                    <span className="mt-0.5 block text-[12px] text-subtle">
                      {service.day}
                    </span>
                  </span>
                  <span className="whitespace-nowrap font-medium tabular-nums text-foreground">
                    {service.time}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[13px] leading-relaxed text-subtle">
              {formatAddress(address)}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.legalName}. All rights reserved.
          </p>
          <p className="font-medium tracking-[0.02em] text-muted">
            {siteConfig.motto}
          </p>
        </div>
      </div>
    </footer>
  );
}
