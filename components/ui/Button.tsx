import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type ButtonVariant = "primary" | "onDark" | "outline" | "outlineOnDark" | "text";

const base =
  "group inline-flex items-center justify-center gap-3 rounded-sm px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-500 ease-std focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-clay text-linen hover:bg-clay-hover focus-visible:ring-clay focus-visible:ring-offset-linen",
  onDark: "bg-champagne text-olive hover:bg-linen focus-visible:ring-champagne focus-visible:ring-offset-olive",
  outline:
    "ring-1 ring-olive text-olive hover:bg-olive hover:text-linen focus-visible:ring-clay focus-visible:ring-offset-linen",
  outlineOnDark:
    "ring-1 ring-champagne text-champagne hover:bg-champagne hover:text-olive focus-visible:ring-champagne focus-visible:ring-offset-olive",
  text: "px-0 py-1 text-clay border-b border-clay hover:text-clay-hover focus-visible:ring-clay focus-visible:ring-offset-linen",
};

export function buttonClass(variant: ButtonVariant = "primary", className = "") {
  return `${base} ${buttonVariants[variant]} ${className}`;
}

export function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 14 14"
      className={`h-3.5 w-3.5 transition-transform duration-500 ease-luxe group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d="M3 11 11 3M5 3h6v6" />
    </svg>
  );
}

/** Internal link styled as a button. */
export function ButtonLink({
  variant = "primary",
  className,
  arrow = false,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; arrow?: boolean; children: ReactNode }) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
      {arrow && <ArrowIcon />}
    </Link>
  );
}
