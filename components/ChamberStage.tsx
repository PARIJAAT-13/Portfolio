"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CHAMBER_VARIANTS,
  REDUCED_CHAMBER_VARIANTS,
  type ChamberId,
} from "@/lib/chambers";

interface ChamberStageProps {
  chamberId: ChamberId;
  children: ReactNode;
}

export default function ChamberStage({ chamberId, children }: ChamberStageProps) {
  const shouldReduceMotion = useReducedMotion();
  const variants = shouldReduceMotion
    ? REDUCED_CHAMBER_VARIANTS
    : CHAMBER_VARIANTS[chamberId];

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ transformPerspective: 1200 }}
      className="relative w-full min-h-[100dvh] flex flex-col justify-between"
    >
      {children}
    </motion.div>
  );
}
