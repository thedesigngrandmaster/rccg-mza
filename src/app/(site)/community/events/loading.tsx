import { Skeleton } from "@/components/ui/skeleton";

export default function CommunityEventsLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-14"
    >
      <span className="sr-only">Loading events…</span>
      <div className="max-w-2xl">
        <Skeleton className="h-3 w-20 rounded-full" />
        <Skeleton className="mt-4 h-11 w-56 max-w-full rounded-2xl md:h-14" />
        <Skeleton className="mt-4 h-4 w-full max-w-lg rounded-full" />
        <Skeleton className="mt-6 h-12 w-64 max-w-full rounded-full" />
      </div>

      <div className="mt-10 grid gap-3 sm:grid-cols-2 md:mt-12 md:gap-4">
        <Skeleton className="h-[104px] rounded-2xl" />
        <Skeleton className="h-[104px] rounded-2xl" />
      </div>

      <Skeleton className="mt-14 h-4 w-28 rounded-full" />
      <Skeleton className="mt-3 h-8 w-56 rounded-xl" />

      <div className="mt-7 grid gap-4 md:grid-cols-2 md:gap-5">
        <Skeleton className="h-48 rounded-2xl md:col-span-2" />
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-44 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
