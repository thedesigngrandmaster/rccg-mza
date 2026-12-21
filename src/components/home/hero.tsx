import Link from "next/link";
import { Play } from "lucide-react";
import type { ServiceTime } from "@/types";
import type { SiteAddress } from "@/lib/content-types";

/**
 * Homepage hero — a smooth indigo gradient field (no photography, no glows,
 * no dot patterns) with quiet crest arches, a red-boxed headline and two
 * actions. Its bottom edge flows into the next section through a layered
 * snake-y wave.
 */
export function Hero({
  latest,
  services,
  address,
}: {
  latest: { slug: string; title: string } | null;
  services: ServiceTime[];
  address: SiteAddress;
}) {
  const locality =
    address.area.split(",").pop()?.trim() || address.area || "Surulere";
  const schedule = services
    .slice(0, 2)
    .map((service) => `${service.day}s ${service.time}`);

  return (
    <section
      aria-labelledby="hero-title"
      data-hero
      className="relative isolate overflow-hidden bg-[#141056] text-white"
    >
      {/* Smooth brand field: layered indigo gradient only */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(115%_110%_at_12%_-10%,#3d36c2_0%,rgba(61,54,194,0)_55%),radial-gradient(90%_95%_at_100%_0%,#2b2490_0%,rgba(43,36,144,0)_62%),linear-gradient(180deg,#171160_0%,#120e4a_62%,#0f0c40_100%)]"
      />

      {/* Crest arches, drawn as smooth concentric lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 900 520"
        preserveAspectRatio="xMidYMax meet"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 mx-auto h-[92%] w-[min(100%,900px)] text-white opacity-[0.07]"
      >
        <path d="M250 520V262c0-110 90-200 200-200s200 90 200 200v258" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M320 520V268c0-72 58-130 130-130s130 58 130 130v252" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M390 520V274c0-33 27-60 60-60s60 27 60 60v246" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      {/* Top padding clears the floating pill navbar (the hero sits beneath it) */}
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 pb-[calc(92px+7vw)] pt-[calc(68px+3rem)] text-center sm:px-6 sm:pb-[calc(112px+6vw)] sm:pt-[calc(72px+4rem)] lg:px-8 lg:pb-[148px] lg:pt-[calc(72px+4.5rem)]">
        <h1
          id="hero-title"
          className="max-w-3xl text-balance text-[2rem] font-semibold leading-[1.16] tracking-[-0.034em] text-white sm:text-[2.75rem] md:text-[3.15rem] lg:text-[3.5rem] xl:text-[3.75rem]"
        >
          <span className="box-decoration-clone bg-[#d81810] px-2 pb-1 pt-0.5 [line-height:1.2] sm:px-2.5">
            Come as you are.
            <br />
            Live the Kingdom Life.
          </span>
        </h1>

        <p className="mt-5 max-w-2xl text-pretty text-[15px] font-normal leading-[1.7] text-white/75 sm:text-[17px] md:text-[18px]">
          A parish of The Redeemed Christian Church of God in Surulere, Lagos.
          Join us for warm worship, clear teaching from the Bible, and a church
          family where you belong.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 md:mt-8 md:gap-3">
          <Link
            href="/visit"
            className="inline-flex h-12 items-center justify-center rounded-full bg-white px-7 text-[15px] font-medium text-[#171160] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.6)] transition-[background-color,transform] duration-200 hover:bg-white/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#171160]"
          >
            Plan your visit
          </Link>
          {latest ? (
            <Link
              href={`/sermons/${latest.slug}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 text-[15px] font-medium text-white transition-[background-color,transform] duration-200 hover:bg-white/15 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#171160]"
            >
              <span
                aria-hidden="true"
                className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-[#171160]"
              >
                <Play className="ml-px size-2.5 fill-current" />
              </span>
              <span className="sm:hidden">Watch latest</span>
              <span className="hidden sm:inline">Watch the latest sermon</span>
              <span className="sr-only">: {latest.title}</span>
            </Link>
          ) : null}
        </div>

        <p className="mt-5 inline-flex max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-0.5 text-[12px] font-medium leading-relaxed text-white/60 sm:text-[13px]">
          {schedule.map((item) => (
            <span key={item}>{item}</span>
          ))}
          <span className="hidden sm:inline">
            {address.street}, {locality}
          </span>
        </p>
      </div>

      {/* Snake-y wave into the next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
      >
        <svg
          viewBox="0 0 1440 190"
          preserveAspectRatio="none"
          className="block h-[72px] w-full sm:h-[104px] lg:h-[136px]"
        >
          {/* translucent trailing wave */}
          <path
            d="M0 96 C 150 34 292 148 474 132 C 676 114 760 26 958 44 C 1136 60 1236 150 1344 130 C 1384 122 1414 108 1440 92 L1440 190 L0 190 Z"
            fill="rgba(255,255,255,0.10)"
          />
          {/* main wave filled with the next section's page colour */}
          <path
            d="M0 134 C 168 92 300 168 512 146 C 734 124 836 44 1046 68 C 1218 88 1300 150 1392 132 C 1412 128 1428 122 1440 114 L1440 190 L0 190 Z"
            className="fill-background"
          />
        </svg>
      </div>
    </section>
  );
}
