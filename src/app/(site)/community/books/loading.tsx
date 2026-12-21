import { Skeleton } from "@/components/ui/skeleton";

export default function CommunityBooksLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-14"
    >
      <span className="sr-only">Loading books…</span>
      <div className="max-w-2xl">
        <Skeleton className="h-11 w-36 max-w-full rounded-2xl md:h-14" />
        <Skeleton className="mt-4 h-4 w-full max-w-lg rounded-full" />
        <Skeleton className="mt-6 h-12 w-72 max-w-full rounded-full" />
      </div>

      <div className="mt-10 flex flex-col gap-7 sm:flex-row sm:gap-9">
        <Skeleton className="aspect-[2/3] w-[148px] shrink-0 rounded-lg sm:w-[190px]" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-4 w-40 rounded-full" />
          <Skeleton className="h-10 w-full max-w-md rounded-2xl" />
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="h-4 w-full max-w-lg rounded-full" />
          <Skeleton className="h-12 w-52 rounded-xl" />
        </div>
      </div>

      <div className="mt-14 space-y-8">
        <Skeleton className="h-8 w-24 rounded-xl" />
        <div className="grid gap-x-10 gap-y-7 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4 border-t border-border pt-5">
              <Skeleton className="aspect-[2/3] w-[84px] shrink-0 rounded-lg sm:w-[104px]" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-5 w-3/4 rounded-full" />
                <Skeleton className="h-4 w-1/3 rounded-full" />
                <Skeleton className="h-4 w-full rounded-full" />
                <Skeleton className="h-4 w-5/6 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
