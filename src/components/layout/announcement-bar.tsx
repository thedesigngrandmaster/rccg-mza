import Link from "next/link";
import { AnnouncementDismiss } from "@/components/layout/dismiss-announcement";

/**
 * Pinned homepage announcement: a full-width strip at the very top of the
 * landing page, above the navbar, in a burnt-yellow that contrasts the indigo
 * palette. Content comes from the admin store (settings.announcement).
 * Dismissal is remembered per message id; change the id in /adb → Site & Live
 * to re-show it to everyone.
 */
export function AnnouncementBar({
  id,
  text,
  href,
  linkLabel,
}: {
  id: string;
  text: string;
  href: string;
  linkLabel: string;
}) {
  if (!text.trim()) return null;
  return (
    <aside
      aria-label="Announcement"
      className="announcement-bar relative bg-[#cf9526] text-[#1a1305]"
    >
      <div className="mx-auto flex min-h-10 max-w-6xl flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-11 py-2 text-center text-[13px] font-medium leading-snug sm:px-14">
        <span className="text-balance">{text}</span>
        {href ? (
          <Link
            href={href}
            className="inline-flex items-center whitespace-nowrap rounded px-0.5 font-semibold underline decoration-[#1a1305]/45 underline-offset-4 transition-colors hover:decoration-[#1a1305] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a1305]"
          >
            {linkLabel || "Details"}
          </Link>
        ) : null}
      </div>
      <AnnouncementDismiss id={id} />
    </aside>
  );
}
