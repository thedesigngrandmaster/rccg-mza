"use client";

import { usePathname } from "next/navigation";
import type { AnnouncementSettings } from "@/lib/content-types";
import { AnnouncementBar } from "./announcement-bar";
import { SiteHeader } from "./site-header";

/**
 * Top-of-page chrome for the public site: the pinned announcement strip sits
 * above the floating navbar on the landing page only.
 */
export function SiteChrome({
  announcement,
}: {
  announcement: AnnouncementSettings;
}) {
  const pathname = usePathname();
  return (
    <>
      {pathname === "/" ? <AnnouncementBar {...announcement} /> : null}
      <SiteHeader />
    </>
  );
}
