"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Dismisses the homepage announcement before paint (class on <html> set by
 * the root layout's boot script), so there is no flash or layout shift.
 */
export function AnnouncementDismiss({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  const dismiss = () => {
    document.documentElement.classList.add("announcement-dismissed");
    try {
      localStorage.setItem(`mza-announcement:${id}`, "dismissed");
    } catch {
      /* storage may be unavailable in private mode */
    }
  };

  return (
    <button
      type="button"
      onClick={dismiss}
      aria-label="Dismiss announcement"
      title="Dismiss"
      className={cn(
        "absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-[#1a1305]/70 transition-colors hover:bg-black/10 hover:text-[#1a1305] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a1305] sm:right-4",
        className,
      )}
    >
      <X aria-hidden="true" className="size-4" />
    </button>
  );
}
