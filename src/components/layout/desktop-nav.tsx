"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartHandshake } from "lucide-react";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * Desktop navigation (lg+): links sit in a soft pill tray inside the floating
 * navbar; the active link lifts onto its own surface pill, with a compact
 * Give button beside it. Below lg the bottom tab bar takes over.
 */
export function DesktopNav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="hidden items-center gap-1.5 lg:flex">
      <nav
        aria-label="Primary"
        className="flex items-center gap-0.5 rounded-full bg-surface-muted/80 p-1"
      >
        {siteConfig.nav.map((link) => {
          const active = isActive(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center rounded-full px-3.5 text-sm transition-[background-color,color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface xl:px-4",
                active
                  ? "bg-surface font-medium text-foreground shadow-[0_1px_2px_rgba(16,16,24,0.06),0_6px_14px_-8px_rgba(16,16,24,0.25)]"
                  : "font-medium text-muted hover:text-foreground",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <Link
        href="/give"
        aria-current={isActive("/give") ? "page" : undefined}
        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-cta px-4 text-sm font-medium text-cta-foreground shadow-soft transition-[background-color,transform] duration-200 hover:bg-cta-hover active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        <HeartHandshake aria-hidden="true" className="size-4" />
        Give
      </Link>
    </div>
  );
}
