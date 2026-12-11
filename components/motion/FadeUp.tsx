"use client";

import { Children, createElement, useEffect, type CSSProperties, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { DURATION, EASE_LUXE, STAGGER } from "./ease";

/** Settle distance: small, so a late trigger never looks like a gap. */
const RISE = { desktop: 16, mobile: 10 } as const;

type FadeTag = "div" | "li" | "p" | "span" | "section" | "article";

/**
 * Block entrance. Content is visible from the first paint (never opacity 0,
 * so a fast fling on a slow phone never shows a blank gap): it only settles
 * a few pixels upward (transform only), starting well before it scrolls
 * into view. Reduced motion: no movement at all.
 *
 * The offset lives in a motion value so the server HTML and first client
 * render match; the mobile / reduced values are applied after mount.
 */
export function FadeUp({
  children,
  delay = 0,
  className,
  as = "div",
  instant = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: FadeTag;
  /**
   * Above the fold: run on first paint with the CSS twin of this animation
   * (globals.css .enter-fade) instead of waiting for hydration.
   */
  instant?: boolean;
}) {
  if (instant) {
    return createElement(
      as,
      { className: `enter-fade ${className ?? ""}`, style: { "--enter-delay": `${delay}s` } as CSSProperties },
      children,
    );
  }
  return <FadeUpInView delay={delay} className={className} as={as}>{children}</FadeUpInView>;
}

/** Starts the settle while the block is still up to 30% of a screen below the fold. */
export const EARLY_VIEWPORT = { once: true, amount: 0, margin: "0px 0px 30% 0px" } as const;

function FadeUpInView({
  children,
  delay,
  className,
  as,
}: {
  children: ReactNode;
  delay: number;
  className?: string;
  as: FadeTag;
}) {
  const reduce = useReducedMotion();
  const y = useMotionValue<number>(RISE.desktop);

  useEffect(() => {
    if (reduce) y.set(0);
    else if (window.matchMedia("(max-width: 767px)").matches) y.set(RISE.mobile);
  }, [reduce, y]);

  const Comp = motion[as];
  return (
    <Comp
      className={className}
      style={{ y }}
      whileInView={reduce ? undefined : { y: 0 }}
      viewport={EARLY_VIEWPORT}
      transition={{ duration: DURATION.fadeUp, ease: EASE_LUXE, delay }}
    >
      {children}
    </Comp>
  );
}

/** Wraps each child in FadeUp, 0.08s apart. */
export function Stagger({
  children,
  as = "div",
  itemAs = "div",
  className,
  itemClassName,
  delay = 0,
}: {
  children: ReactNode;
  as?: "div" | "ul" | "ol" | "nav";
  itemAs?: FadeTag;
  className?: string;
  itemClassName?: string;
  delay?: number;
}) {
  return createElement(
    as,
    { className },
    Children.toArray(children).map((child, i) => (
      <FadeUp key={i} as={itemAs} className={itemClassName} delay={delay + i * STAGGER.siblings}>
        {child}
      </FadeUp>
    )),
  );
}
