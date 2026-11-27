"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Mail } from "lucide-react";
import { BRAND } from "@/lib/portfolio-data";
import type { ChamberId } from "@/lib/chambers";
import { GitHubIcon, LinkedInIcon } from "./ui/BrandIcons";
import { ATELIER_EASE, MagneticWrap } from "./ui/MotionPrimitives";

interface HeroSectionProps {
  /** Normalized scroll emergence progress (0 = initial clean Hero .. 1 = scrolled down) */
  emergenceProgress: number;
  onNavigate: (id: ChamberId) => void;
}

/**
 * Unobstructed Cinematic Opening Hero inside natural document scroll flow.
 * - Inspected portrait positioning leaves the subject face clear in upper-middle/right.
 * - Keeps minimal typography tucked into lower-left (desktop) / bottom dark area (mobile).
 * - Never blocks natural wheel, trackpad, or touch scrolling.
 */
export default function HeroSection({
  emergenceProgress,
  onNavigate,
}: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  const copyOpacity = Math.max(0.25, 1 - emergenceProgress * 0.9);
  const copyTranslateY = shouldReduceMotion ? 0 : emergenceProgress * -16;

  return (
    <section
      id="home"
      data-chamber="home"
      className="relative min-h-[100svh] w-full flex flex-col justify-end pt-20 pb-24 sm:pb-16 lg:pb-14 px-4 sm:px-8 lg:px-12 overflow-x-clip"
      aria-label="Hero"
    >
      <div
        style={{
          opacity: copyOpacity,
          transform: `translate3d(0, ${copyTranslateY}px, 0)`,
        }}
        className="relative z-10 max-w-md space-y-3.5 sm:space-y-4 pointer-events-auto"
      >
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: ATELIER_EASE }}
          className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-300"
        >
          <span className="text-white">{BRAND.name}</span>
          <span className="text-zinc-600">/</span>
          <span>AI &amp; Web Developer</span>
        </motion.div>

        <h1 className="font-display text-[1.75rem] min-[375px]:text-[2rem] sm:text-5xl font-medium tracking-[-0.03em] text-white leading-[1.04]">
          <span className="block">Intelligent Systems.</span>
          <span className="block font-editorial italic font-normal text-gradient pr-1 mt-0.5">
            Built for real-world impact.
          </span>
        </h1>

        <p className="hidden sm:block text-xs sm:text-sm text-zinc-400 leading-[1.65]">
          {BRAND.subtext}
        </p>

        {/* Touch-friendly Actions (44px targets on mobile) */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <MagneticWrap strength={0.14}>
            <button
              type="button"
              onClick={() => onNavigate("about")}
              className="group min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs hover:bg-cyan-300 transition-colors"
            >
              <span>Explore Portfolio</span>
              <ArrowDown
                size={13}
                className="group-hover:translate-y-0.5 transition-transform"
              />
            </button>
          </MagneticWrap>

          <button
            type="button"
            onClick={() => onNavigate("work")}
            className="min-h-[44px] px-3 inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-200 hover:text-cyan-300 transition-colors"
          >
            <span>10 Projects</span>
            <ArrowUpRight size={12} />
          </button>

          <div className="hidden sm:flex items-center gap-2.5 ml-auto">
            {[
              { icon: GitHubIcon, href: BRAND.githubUrl, label: "GitHub Profile" },
              { icon: LinkedInIcon, href: BRAND.linkedinUrl, label: "LinkedIn Profile" },
              { icon: Mail, href: `mailto:${BRAND.email}`, label: "Send Email" },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={label}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-400 hover:text-cyan-300 transition-colors"
              >
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
