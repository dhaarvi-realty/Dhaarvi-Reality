"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { DURATION, usePrefersReducedMotion } from "@/components/motion";

// Skip the fade on the first page load so content isn't hidden before
// hydration (LCP); fade in (0.3s) on every client-side navigation after
// that. No fade with reduced motion.
let hasLoaded = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const first = !hasLoaded;
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    hasLoaded = true;
  }, []);
  return (
    <motion.div
      initial={first || reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DURATION.page }}
    >
      {children}
    </motion.div>
  );
}
