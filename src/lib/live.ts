import type { ServiceTime } from "@/types";

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Current wall-clock time in Lagos (WAT, UTC+1 all year — no DST). */
function lagosNow(now: Date) {
  return new Date(now.getTime() + (60 + now.getTimezoneOffset()) * 60000);
}

export interface LiveStatus {
  live: boolean;
  service: ServiceTime | null;
}

/**
 * A service is "live" during its window on the configured weekday, in Lagos
 * time. `forceLive` overrides the schedule (handy for previewing the live
 * state before Sunday). Services + forceLive come from the admin content.
 */
export function getLiveStatus(
  now: Date = new Date(),
  services: readonly ServiceTime[] = [],
  forceLive = false,
): LiveStatus {
  if (forceLive && services.length > 0) {
    return { live: true, service: services[0] };
  }
  if (forceLive) {
    return {
      live: true,
      service: {
        day: "Today",
        name: "Sunday Worship",
        time: "",
        startLocal: "09:00",
        endLocal: "11:00",
        weekday: 0,
        note: "",
      },
    };
  }

  const local = lagosNow(now);
  const weekday = local.getDay();
  const minutes = local.getHours() * 60 + local.getMinutes();

  for (const service of services) {
    if (service.weekday !== weekday) continue;
    if (
      minutes >= toMinutes(service.startLocal) &&
      minutes < toMinutes(service.endLocal)
    ) {
      return { live: true, service };
    }
  }

  return { live: false, service: null };
}
