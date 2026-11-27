"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";

export const ATELIER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticWrap({ children, className = "", strength = 0.28 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 20, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 280, damping: 20, mass: 0.5 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) * strength);
    y.set((e.clientY - centerY) * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: shouldReduceMotion ? 0 : springX, y: shouldReduceMotion ? 0 : springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface SpotlightPanelProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  spotlightColor?: string;
}

export function SpotlightPanel({
  children,
  className = "",
  spotlightColor = "rgba(56, 232, 255, 0.12)",
  ...props
}: SpotlightPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });
  const shouldReduceMotion = useReducedMotion();

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const onMouseLeave = () => {
    setPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      ref={panelRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={`relative overflow-hidden ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-500"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(480px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      {children}
    </motion.div>
  );
}

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  titleLead: string;
  titleEmphasis: string;
  titleEnd?: string;
  subtitle?: string;
  isInView: boolean;
  rightSlot?: React.ReactNode;
}

export function SectionHeader({
  index,
  eyebrow,
  titleLead,
  titleEmphasis,
  titleEnd,
  subtitle,
  isInView,
  rightSlot,
}: SectionHeaderProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="mb-14 md:mb-20">
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: ATELIER_EASE }}
        className="flex items-center gap-3 mb-5"
      >
        <span className="font-mono-tech text-[11px] tracking-[0.22em] text-cyan-300/90 uppercase">
          {index}
        </span>
        <span className="h-px w-6 bg-white/20" />
        <span className="font-mono-tech text-[11px] tracking-[0.22em] text-zinc-400 uppercase">
          {eyebrow}
        </span>
      </motion.div>

      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <motion.h2
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75, ease: ATELIER_EASE, delay: 0.06 }}
          className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.025em] text-white leading-[1.06]"
        >
          {titleLead}{" "}
          <span className="font-editorial italic font-normal text-gradient pr-1">
            {titleEmphasis}
          </span>
          {titleEnd ? ` ${titleEnd}` : ""}
        </motion.h2>

        {rightSlot && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: ATELIER_EASE, delay: 0.14 }}
          >
            {rightSlot}
          </motion.div>
        )}
      </div>

      {subtitle && (
        <motion.p
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75, ease: ATELIER_EASE, delay: 0.12 }}
          className="mt-5 max-w-2xl text-sm sm:text-base text-zinc-400 leading-[1.7]"
        >
          {subtitle}
        </motion.p>
      )}

      <motion.div
        initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : {}}
        transition={{ duration: 0.9, ease: ATELIER_EASE, delay: 0.18 }}
        className="mt-8 h-px w-full origin-left bg-white/[0.09]"
      />
    </div>
  );
}
