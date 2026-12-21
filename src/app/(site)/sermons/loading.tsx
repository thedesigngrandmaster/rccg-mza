import { Skeleton } from "@/components/ui/skeleton";

export default function SermonsLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto max-w-6xl px-5 pt-8 md:px-8 md:pt-14"
    >
      <span className="sr-only">Loading sermons…</span>
      <div className="max-w-2xl">
        <Skeleton className="h-3 w-28 rounded-full" />
        <Skeleton className="mt-4 h-11 w-80 max-w-full rounded-2xl md:h-14 md:w-[28rem]" />
        <Skeleton className="mt-4 h-4 w-full max-w-xl rounded-full" />
        <Skeleton className="mt-2 h-4 w-2/3 rounded-full" />
      </div>

      <Skeleton className="mt-9 h-13 w-full rounded-2xl" />

      <div className="mt-5 flex gap-2 overflow-hidden">
        {[72, 88, 104, 92, 76].map((w, i) => (
          <Skeleton key={i} className="h-10 shrink-0 rounded-full" style={{ width: w }} />
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <Skeleton className="h-10 w-36 rounded-full" />
        <Skeleton className="h-10 w-32 rounded-full" />
      </div>

      <Skeleton className="mt-8 h-4 w-40 rounded-full" />

      <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-7">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
            <Skeleton className="mt-4 h-3 w-20 rounded-full" />
            <Skeleton className="mt-3 h-5 w-4/5 rounded-lg" />
            <Skeleton className="mt-3 h-3.5 w-1/2 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
