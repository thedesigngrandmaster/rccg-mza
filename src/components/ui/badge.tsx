import { cn } from "@/lib/utils";

type BadgeVariant = "brand" | "accent" | "neutral" | "on-dark";

const variants: Record<BadgeVariant, string> = {
  brand: "bg-brand-soft text-brand",
  accent: "bg-accent-soft text-accent",
  neutral: "bg-surface-muted text-muted",
  "on-dark": "bg-white/10 text-white/90 backdrop-blur-sm",
};

export function Badge({
  variant = "brand",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11.5px] font-medium leading-tight",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
