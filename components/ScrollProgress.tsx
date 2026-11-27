"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CHAMBERS } from "@/lib/chambers";

export default function ScrollProgress({ activeIndex }: { activeIndex: number }) {
  const shouldReduceMotion = useReducedMotion();
  const ratio = (activeIndex + 1) / CHAMBERS.length;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[9999] origin-left bg-gradient-to-r from-white via-[#38e8ff] to-white"
      animate={{ scaleX: ratio }}
      transition={shouldReduceMotion ? { duration: 0.01 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}
