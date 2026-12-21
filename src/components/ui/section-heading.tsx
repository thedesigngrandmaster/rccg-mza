import { cn } from "@/lib/utils";

export function SectionHeading({
  id,
  title,
  description,
  action,
  className,
  as: Heading = "h2",
}: {
  id?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-x-6 gap-y-3",
        className,
      )}
    >
      <div className="max-w-2xl">
        <Heading
          id={id}
          className="text-balance text-[1.625rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground md:text-[2rem]"
        >
          {title}
        </Heading>
        {description ? (
          <p className="mt-2.5 text-pretty text-[0.9375rem] leading-relaxed text-muted md:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
