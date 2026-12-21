import { Skeleton } from "@/components/ui/skeleton";

export default function CommunityAnnouncementsLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-14"
    >
      <span className="sr-only">Loading announcements…</span>
      <div className="max-w-2xl">
        <Skeleton className="h-3 w-20 rounded-full" />
        <Skeleton className="mt-4 h-11 w-72 max-w-full rounded-2xl md:h-14" />
        <Skeleton className="mt-4 h-4 w-full max-w-lg rounded-full" />
        <Skeleton className="mt-6 h-12 w-64 max-w-full rounded-full" />
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-4 lg:col-span-8">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-border bg-surface p-5 md:p-6">
              <Skeleton className="h-3 w-24 rounded-full" />
              <Skeleton className="mt-4 h-6 w-4/5 rounded-lg" />
              <Skeleton className="mt-4 h-4 w-full rounded-full" />
              <Skeleton className="mt-2.5 h-4 w-11/12 rounded-full" />
              <Skeleton className="mt-2.5 h-4 w-2/3 rounded-full" />
            </div>
          ))}
        </div>
        <div className="space-y-4 lg:col-span-4">
          <Skeleton className="h-56 rounded-3xl" />
          <Skeleton className="h-52 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}
