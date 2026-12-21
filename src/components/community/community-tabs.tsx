"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, Megaphone } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/community/events", label: "Events", icon: CalendarDays },
  { href: "/community/announcements", label: "Announcements", icon: Megaphone },
  { href: "/community/books", label: "Books", icon: BookOpen },
];

export function CommunityTabs() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Community sections"
      className="inline-flex max-w-full rounded-full border border-border bg-surface p-1 shadow-soft"
    >
      {tabs.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5",
              active
                ? "bg-cta text-cta-foreground"
                : "text-muted hover:text-foreground",
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
