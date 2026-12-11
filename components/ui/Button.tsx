import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type ButtonVariant = "primary" | "onDark" | "outline" | "outlineOnDark" | "text" | "textOnDark";
/**
 * Two sizes, both at least 44px tall to tap:
 * - md (default): 48px, the page's main actions.
 * - sm: 44px, compact rows (header, hero contact actions, success shortcut).
 * The text variants (`text` on light, `textOnDark` on olive) have no box;
 * they keep a 44px tap height with a tight underline.
 */
export type ButtonSize = "md" | "sm";

const base =
  "group inline-flex items-center justify-center rounded-sm text-xs font-semibold uppercase tracking-[0.12em] transition-colors duration-500 ease-std focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

const sizes: Record<ButtonSize, string> = {
  md: "min-h-12 gap-3 px-6 py-3",
  sm: "min-h-11 gap-2.5 px-4 py-2",
};

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-clay text-linen hover:bg-clay-hover focus-visible:ring-clay focus-visible:ring-offset-linen",
  onDark: "bg-champagne text-olive hover:bg-linen focus-visible:ring-champagne focus-visible:ring-offset-olive",
  outline:
    "ring-1 ring-olive text-olive hover:bg-olive hover:text-linen focus-visible:ring-clay focus-visible:ring-offset-linen",
  outlineOnDark:
    "ring-1 ring-champagne text-champagne hover:bg-champagne hover:text-olive focus-visible:ring-champagne focus-visible:ring-offset-olive",
  text: "text-clay underline decoration-clay decoration-1 underline-offset-[6px] hover:text-clay-hover hover:decoration-clay-hover focus-visible:ring-clay focus-visible:ring-offset-linen",
  textOnDark:
    "text-champagne underline decoration-champagne/60 decoration-1 underline-offset-[6px] hover:text-linen hover:decoration-champagne focus-visible:ring-champagne focus-visible:ring-offset-olive",
};

/** Classes for a button-styled <a>, <button> or <Link>. */
export function buttonClass(variant: ButtonVariant = "primary", className = "", size: ButtonSize = "md") {
  const box = variant === "text" || variant === "textOnDark" ? "min-h-11 gap-2" : sizes[size];
  return `${base} ${box} ${buttonVariants[variant]} ${className}`;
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
  size = "md",
  className,
  arrow = false,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize; arrow?: boolean; children: ReactNode }) {
  return (
    <Link className={buttonClass(variant, className, size)} {...props}>
      {children}
      {arrow && <ArrowIcon />}
    </Link>
  );
}
