"use client";

import { useEffect, useState } from "react";
import type { ServiceTime } from "@/types";
import { getLiveStatus, type LiveStatus } from "@/lib/live";
import { formatLocalTime } from "@/lib/utils";
import { WatchLiveButtons } from "./watch-live-buttons";

export interface LiveConfig {
  services: ServiceTime[];
  forceLive: boolean;
  youtubeUrl: string;
  facebookUrl: string;
}

/**
 * Live state is resolved on the client (Lagos time vs. service windows from
 * the admin store) so statically generated pages always show the right
 * status. Visiting any page with `?live=1` previews the live state.
 */
export function useLiveStatus({ services, forceLive }: LiveConfig) {
  const [status, setStatus] = useState<LiveStatus>({ live: false, service: null });

  useEffect(() => {
    const compute = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.has("live")) {
        setStatus(
          getLiveStatus(new Date(Date.UTC(2026, 11, 20, 8, 30)), services, true),
        );
        return;
      }
      setStatus(getLiveStatus(new Date(), services, forceLive));
    };
    compute();
    const id = window.setInterval(compute, 30000);
    return () => window.clearInterval(id);
  }, [services, forceLive]);

  return status;
}

/** Banner shown while a service is in progress. */
export function LiveBanner({
  services,
  forceLive,
  youtubeUrl,
  facebookUrl,
}: LiveConfig) {
  const { live, service } = useLiveStatus({ services, forceLive, youtubeUrl, facebookUrl });
  if (!live || !service) return null;

  return (
    <div className="rounded-2xl border border-accent/25 bg-surface p-4 shadow-soft sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-md bg-live px-2.5 py-1 text-xs font-semibold text-live-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-white" />
            Live now
          </span>
          <div>
            <p className="text-pretty text-[15px] font-semibold tracking-[-0.015em] text-foreground">
              We&apos;re live now: {service.name}
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-muted">
              Streaming until {formatLocalTime(service.endLocal)} on YouTube and
              Facebook. Come and join us.
            </p>
          </div>
        </div>
        <WatchLiveButtons
          youtubeUrl={youtubeUrl}
          facebookUrl={facebookUrl}
          size="sm"
          layout="row"
          className="shrink-0"
        />
      </div>
    </div>
  );
}
