"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { DURATION } from "@/components/motion/ease";

// Skip the fade on the first page load so content isn't hidden before
// hydration (LCP); fade in on every client-side navigation after that.
let hasLoaded = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const first = !hasLoaded;
  useEffect(() => {
    hasLoaded = true;
  }, []);
  return (
    <motion.div
      initial={first ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DURATION.page }}
    >
      {children}
    </motion.div>
  );
}
