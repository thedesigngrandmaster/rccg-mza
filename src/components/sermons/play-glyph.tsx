import { cn } from "@/lib/utils";

/** Circular "play" pill laid over a sermon visual on hover / focus. */
export function PlayGlyph({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims = {
    sm: "size-9",
    md: "size-12",
    lg: "size-16 md:size-20",
  }[size];
  const icon = {
    sm: "size-3.5",
    md: "size-4.5",
    lg: "size-6 md:size-7",
  }[size];
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-[#171160] text-white shadow-[0_16px_38px_-12px_rgba(12,10,60,0.6)] ring-2 ring-white/90 transition-transform duration-300 ease-out-soft",
        dims,
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={cn("translate-x-[1.5px]", icon)}
        aria-hidden="true"
      >
        <path d="M7.5 5.2a1 1 0 0 1 1.5-.86l10 6.8a1 1 0 0 1 0 1.72l-10 6.8a1 1 0 0 1-1.5-.86V5.2Z" />
      </svg>
    </span>
  );
}
