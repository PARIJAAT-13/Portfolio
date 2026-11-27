"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Mail } from "lucide-react";
import { BRAND } from "@/lib/portfolio-data";
import type { ChamberId } from "@/lib/chambers";
import { GitHubIcon, LinkedInIcon } from "./ui/BrandIcons";
import { ATELIER_EASE, MagneticWrap } from "./ui/MotionPrimitives";

interface HeroSectionProps {
  /** Normalized scroll emergence progress across Hero runway (0 = pure video open .. 1 = awakened interface) */
  emergenceProgress: number;
  onNavigate: (id: ChamberId) => void;
  onScrollAwaken: () => void;
}

/**
 * Clean, Unobstructed Cinematic Opening Hero + Scroll-Awakening Runway.
 * - Inspected video subject framing places face at x~58%..79% (desktop) & y~12%..46% (mobile).
 * - At scroll=0: keeps face 100% free of overlays. Hero copy rests quietly in lower-left (desktop)
 *   or bottom chest margin (mobile).
 * - Scrolling downward smoothly recedes the minimal title while awakening the AI Core,
 *   9-sector navigation, telemetry, and portfolio modules from depth.
 */
export default function HeroSection({
  emergenceProgress,
  onNavigate,
  onScrollAwaken,
}: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  // Smooth scroll-choreographed recession as interactive AI Core emerges
  const copyOpacity = Math.max(0, 1 - emergenceProgress * 1.45);
  const copyTranslateY = shouldReduceMotion ? 0 : emergenceProgress * -28;
  const ringOpacity = Math.max(0, Math.min(1, (emergenceProgress - 0.12) * 1.4));

  return (
    <section
      id="home"
      className="relative h-[175dvh] w-full"
      aria-label="Hero Video Entrance"
    >
      <div className="sticky top-0 h-[100dvh] w-full flex flex-col justify-end px-5 sm:px-8 lg:px-12 pb-20 sm:pb-16 lg:pb-14 overflow-hidden">
        {/* Scroll Emergence Subtle Status Cue (Invisible at scroll=0, fades in while scrolling down) */}
        <div
          aria-hidden={ringOpacity < 0.05}
          style={{ opacity: ringOpacity }}
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 hidden md:flex justify-center transition-opacity duration-150"
        >
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.28em] text-cyan-300/80 px-4 py-1.5 rounded-full bg-black/60 border border-white/[0.1]">
            Awakening Interactive Environment · {Math.round(emergenceProgress * 100)}%
          </span>
        </div>

        {/* Minimal Hero Identity Anchor Positioned Strictly Outside Subject Face */}
        <div
          style={{
            opacity: copyOpacity,
            transform: `translate3d(0, ${copyTranslateY}px, 0)`,
          }}
          className="relative z-10 max-w-md space-y-4 pointer-events-auto"
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: ATELIER_EASE }}
            className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-zinc-300"
          >
            <span className="text-white">{BRAND.name}</span>
            <span className="text-zinc-600">/</span>
            <span>AI &amp; Web Developer</span>
          </motion.div>

          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-white leading-[1.02]">
            <span className="block">Intelligent Systems.</span>
            <span className="block font-editorial italic font-normal text-gradient pr-1 mt-0.5">
              Built for real-world impact.
            </span>
          </h1>

          <p className="hidden sm:block text-xs sm:text-sm text-zinc-400 leading-[1.65]">
            {BRAND.subtext}
          </p>

          {/* Minimal Scroll Invite + Quick Access Row */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <MagneticWrap strength={0.14}>
              <button
                type="button"
                onClick={onScrollAwaken}
                className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs hover:bg-cyan-300 transition-colors"
              >
                <span>Scroll to Awaken Core</span>
                <ArrowDown
                  size={13}
                  className="group-hover:translate-y-0.5 transition-transform"
                />
              </button>
            </MagneticWrap>

            <button
              type="button"
              onClick={() => onNavigate("work")}
              className="inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-200 hover:text-cyan-300 transition-colors"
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
                  className="text-zinc-400 hover:text-cyan-300 transition-colors p-1"
                >
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
