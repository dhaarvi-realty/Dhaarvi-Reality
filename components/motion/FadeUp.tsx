"use client";

import { Children, createElement, useEffect, type CSSProperties, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { DURATION, EASE_LUXE, STAGGER } from "./ease";

type FadeTag = "div" | "li" | "p" | "span" | "section" | "article";

/**
 * Opacity 0→1 with a short rise (28px desktop, 16px mobile), once at 20% in
 * view. Reduced motion: 0.2s opacity only.
 *
 * The rise lives in a motion value so the server HTML and first client render
 * match; the mobile / reduced values are applied after mount, before the
 * element can enter view.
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
   * (globals.css .enter-fade) instead of waiting for hydration and in-view.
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
  const y = useMotionValue(28);

  useEffect(() => {
    if (reduce) y.set(0);
    else if (window.matchMedia("(max-width: 767px)").matches) y.set(16);
  }, [reduce, y]);

  const Comp = motion[as];
  return (
    <Comp
      className={className}
      style={{ y }}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: reduce ? DURATION.reduced : DURATION.fadeUp,
        ease: EASE_LUXE,
        delay: reduce ? 0 : delay,
      }}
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
