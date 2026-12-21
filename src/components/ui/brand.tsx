import Image from "next/image";
import Link from "next/link";
import logo from "../../../public/rccg-mza-logo.png";
import { cn } from "@/lib/utils";

/**
 * Parish crest + wordmark. `subtitle` overrides the second line (the admin
 * passes "Parish Studio"); the public site shows the RCCG parish line.
 */
export function Brand({
  className,
  href = "/",
  size = "md",
  subtitle,
}: {
  className?: string;
  href?: string;
  size?: "sm" | "md";
  subtitle?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className,
      )}
    >
      <Image
        src={logo}
        alt=""
        width={80}
        height={80}
        priority
        sizes="40px"
        className={cn(
          "shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(16,16,24,0.12)]",
          size === "sm" ? "size-8" : "size-9 md:size-10",
        )}
      />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="whitespace-nowrap text-[14.5px] font-semibold leading-tight tracking-[-0.025em] text-foreground sm:text-[15.5px]">
          Mount Zion Assembly
        </span>
        {subtitle ? (
          <span className="mt-1 truncate text-[10px] font-medium uppercase tracking-[0.15em] text-subtle">
            {subtitle}
          </span>
        ) : (
          <>
            <span className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.13em] text-subtle sm:hidden">
              RCCG, Lagos
            </span>
            <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.15em] text-subtle sm:block">
              RCCG, Surulere Lagos
            </span>
          </>
        )}
      </span>
    </Link>
  );
}
