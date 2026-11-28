"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Mail } from "lucide-react";
import { BRAND } from "@/lib/portfolio-data";
import type { ChamberId } from "@/lib/chambers";
import { GitHubIcon, LinkedInIcon } from "./ui/BrandIcons";
import { MagneticWrap } from "./ui/MotionPrimitives";

interface HeroSectionProps {
  onNavigate: (id: ChamberId) => void;
}

/**
 * Unobstructed Cinematic Opening Hero inside natural document scroll flow.
 * Updates its own subtle scroll fade on a GPU transform ref so scrolling never rerenders parent components.
 */
export default function HeroSection({ onNavigate }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateCopy = () => {
      rafId = 0;
      const copy = copyRef.current;
      const sec = sectionRef.current;
      if (!copy || !sec) return;
      const heroH = sec.offsetHeight || window.innerHeight;
      const progress = Math.max(0, Math.min(1, window.scrollY / Math.max(1, heroH * 0.75)));
      copy.style.opacity = String(Math.max(0.25, 1 - progress * 0.9));
      copy.style.transform = `translate3d(0, ${progress * -16}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateCopy);
    };

    updateCopy();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      data-chamber="home"
      className="relative min-h-[100svh] w-full flex flex-col justify-end pt-20 pb-24 sm:pb-16 lg:pb-14 px-4 sm:px-8 lg:px-12 overflow-x-clip"
      aria-label="Hero overview"
    >
      <div
        ref={copyRef}
        className="relative z-10 max-w-md space-y-3.5 sm:space-y-4 pointer-events-auto"
      >
        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-300">
          <span className="text-white">{BRAND.name}</span>
          <span className="text-zinc-500" aria-hidden="true">/</span>
          <span>{BRAND.title}</span>
        </div>

        <h1 className="font-display text-[1.75rem] min-[375px]:text-[2rem] sm:text-5xl font-medium tracking-[-0.03em] text-white leading-[1.04]">
          <span className="block">Intelligent Systems.</span>
          <span className="block font-editorial italic font-normal text-gradient pr-1 mt-0.5">
            Built for real-world impact.
          </span>
        </h1>

        <p className="hidden sm:block text-xs sm:text-sm text-zinc-300 leading-[1.65]">
          {BRAND.subtext}
        </p>

        {/* High-clarity Conversion CTAs (44px+ touch targets) */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
          <MagneticWrap strength={0.14}>
            <button
              type="button"
              onClick={() => onNavigate("work")}
              className="group min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs hover:bg-cyan-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>View Projects</span>
              <ArrowDown
                size={13}
                className="group-hover:translate-y-0.5 transition-transform"
              />
            </button>
          </MagneticWrap>

          <button
            type="button"
            onClick={() => onNavigate("contact")}
            className="min-h-[44px] px-4 py-2 rounded-full border border-white/25 bg-black/75 hover:border-cyan-400/60 inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-white hover:text-cyan-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span>Hire / Contact</span>
            <ArrowUpRight size={12} />
          </button>

          <div className="flex items-center gap-1 sm:ml-auto">
            {[
              { icon: GitHubIcon, href: BRAND.githubUrl, label: "GitHub Profile" },
              { icon: LinkedInIcon, href: BRAND.linkedinUrl, label: "LinkedIn Profile" },
              { icon: Mail, href: `mailto:${BRAND.email}`, label: "Send Email" },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                aria-label={label}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-zinc-300 hover:text-cyan-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
