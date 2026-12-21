import type { Metadata } from "next";
import { SermonExplorer } from "@/components/sermons/sermon-explorer";
import { getContent } from "@/lib/content";
import { sortSermons } from "@/lib/content-utils";

// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sermons",
  description:
    "Watch and revisit every message from Mount Zion Assembly (RCCG), Surulere, Lagos. Search by title, speaker, or scripture, and filter by series and date.",
  alternates: { canonical: "/sermons" },
};

export default async function SermonsPage() {
  const { sermons, series } = await getContent();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-12">
      <header className="max-w-2xl">
        <h1 className="text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.75rem]">
          Messages from Mount Zion Assembly
        </h1>
        <p className="mt-3.5 max-w-xl text-pretty text-[15px] leading-relaxed text-muted md:text-base">
          Every sermon we have shared, in one place. Search by title, speaker,
          or scripture, or filter by series and date.
        </p>
      </header>

      <div className="mt-8 md:mt-10">
        <SermonExplorer sermons={sortSermons(sermons)} seriesCatalog={series} />
      </div>
    </div>
  );
}
