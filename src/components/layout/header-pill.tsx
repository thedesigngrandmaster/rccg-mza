"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/**
 * The floating navbar pill. While the visitor is at the top of the page
 * (inside the hero on the homepage) the pill is solid white (surface) — it
 * turns into translucent glass with a backdrop blur once they scroll down
 * past the hero. Thresholds are measured from the `[data-hero]` element.
 */
export function HeaderPill({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const compute = () => {
      frame = 0;
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      const threshold = hero
        ? hero.offsetTop + hero.offsetHeight - 96
        : 16;
      setScrolled(window.scrollY > Math.max(24, threshold));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return (
    <div
      className={cn(
        "mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-full border px-2.5 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out-soft sm:px-3",
        scrolled
          ? "border-border/70 bg-surface/70 shadow-[0_18px_40px_-24px_rgba(16,16,24,0.5)] backdrop-blur-xl supports-[backdrop-filter]:bg-surface/55"
          : "border-border bg-surface shadow-[0_12px_28px_-20px_rgba(16,16,24,0.4)]",
      )}
    >
      {children}
    </div>
  );
}
