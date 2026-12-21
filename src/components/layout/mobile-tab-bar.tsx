"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartHandshake, Home, Play, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/sermons", label: "Sermons", icon: Play },
  { href: "/community", label: "Community", icon: Users },
  { href: "/give", label: "Give", icon: HeartHandshake },
] as const;

/**
 * Floating, thumb-friendly tab bar (Home · Sermons · Community · Give) shown
 * below desktop widths. The latest sermon is never more than two taps away.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 lg:hidden">
      {/* soft fade so content glides beneath the bar */}
      <div className="h-8 bg-gradient-to-t from-background via-background/85 to-transparent" />
      <div className="bg-background pb-safe">
        <nav aria-label="Primary" className="px-4 pb-2 pt-1">
          <div className="pointer-events-auto mx-auto flex max-w-md items-stretch gap-0.5 rounded-[22px] border border-border/80 bg-surface/95 p-1 shadow-pill backdrop-blur-xl min-[360px]:gap-1 sm:p-1.5">
            {tabs.map((tab) => {
              const active = isActive(tab.href);
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-[360px]:px-1.5 sm:px-2.5",
                    active
                      ? "bg-brand-soft text-brand"
                      : "text-muted active:text-foreground",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className="size-[21px]"
                    strokeWidth={active ? 2.3 : 1.8}
                  />
                  <span
                    className={cn(
                      "max-w-full truncate text-[10.5px] leading-none tracking-[-0.015em] min-[360px]:text-[11px]",
                      active ? "font-semibold" : "font-medium",
                    )}
                  >
                    {tab.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
