import Link from "next/link";
import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "quiet"
  | "whatsapp"
  | "inverse"
  | "inverse-outline";

type ButtonSize = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-cta text-cta-foreground shadow-soft hover:bg-cta-hover",
  secondary:
    "border border-border bg-surface text-foreground shadow-soft hover:border-border-strong hover:bg-surface-muted",
  ghost: "text-foreground hover:bg-surface-muted",
  quiet: "text-muted hover:bg-surface-muted hover:text-foreground",
  /** Fixed brand green used for WhatsApp community links (same in both themes). */
  whatsapp:
    "bg-[#128040] text-white shadow-soft hover:bg-[#0e6c36] focus-visible:ring-offset-background",
  /** For use on the permanent deep-indigo panel (same in light and dark). */
  inverse: "bg-white text-[#171160] shadow-soft hover:bg-white/90",
  "inverse-outline":
    "border border-white/25 text-white hover:border-white/50 hover:bg-white/10",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-12 px-6 text-base md:h-[3.25rem]",
  icon: "size-11 p-0",
};

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children?: React.ReactNode;
};

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    href?: undefined;
  };

type ButtonAsLink = CommonProps & {
  href: string;
  /** Opens in a new tab with rel protection. */
  external?: boolean;
  "aria-label"?: string;
  onClick?: () => void;
  prefetch?: boolean;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export const Button = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonProps
>(function Button(props, ref) {
  const { variant = "primary", size = "md", className } = props;
  const classes = cn(base, variants[variant], sizes[size], className);

  if (props.href !== undefined) {
    const { href, external, children, ...rest } = props;
    const anchorProps = {
      className: classes,
      "aria-label": rest["aria-label"],
      onClick: rest.onClick,
    };
    if (external) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          {...anchorProps}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        prefetch={rest.prefetch}
        {...anchorProps}
      >
        {children}
      </Link>
    );
  }

  const {
    children,
    variant: _variant,
    size: _size,
    className: _className,
    href: _href,
    ...rest
  } = props;
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={rest.type ?? "button"}
      {...rest}
      className={classes}
    >
      {children}
    </button>
  );
});
