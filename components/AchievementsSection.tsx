"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Award } from "lucide-react";
import { ACHIEVEMENTS, PROJECTS, type ProjectItem } from "@/lib/portfolio-data";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { spatialAudio } from "@/lib/spatial-audio";

interface AchievementsSectionProps {
  onSelectProject?: (project: ProjectItem) => void;
}

const RELATED_PROJECTS: Record<string, string> = {
  "llm-paper": "llm-reliability-ranking",
  "flyrank-lor": "flyrank-search-ml",
  "gcp-genai": "crisislens-ai",
};

export default function AchievementsSection({
  onSelectProject,
}: AchievementsSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const active = ACHIEVEMENTS[selectedIdx] || ACHIEVEMENTS[0];
  const linkedProjectId = RELATED_PROJECTS[active.id];
  const linkedProject = linkedProjectId
    ? PROJECTS.find((p) => p.id === linkedProjectId)
    : undefined;

  const step = (delta: -1 | 1) => {
    spatialAudio.playStep(delta, 0.25);
    setSelectedIdx(
      (prev) => (prev + delta + ACHIEVEMENTS.length) % ACHIEVEMENTS.length
    );
  };

  return (
    <section
      id="achievements"
      data-chamber="achievements"
      aria-labelledby="achievements-heading"
      className="relative py-20 sm:py-28 px-5 sm:px-8 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto w-full relative z-10 space-y-8">
        {/* Editorial Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-4">
          <h2
            id="achievements-heading"
            className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-cyan-300"
          >
            07 // Honors, Finals &amp; Research ({ACHIEVEMENTS.length})
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous achievement"
              className="w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <ArrowLeft size={12} />
            </button>
            <span className="font-mono-tech text-[10px] text-zinc-400 px-1">
              0{selectedIdx + 1} / 0{ACHIEVEMENTS.length}
            </span>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next achievement"
              className="w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <ArrowRight size={12} />
            </button>
          </div>
        </div>

        {/* Spatial Split: Typographic Index + Monumental Honor Specimen */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Index List — below specimen on mobile, left on desktop */}
          <div className="order-last lg:order-first lg:col-span-6 border-y border-white/[0.08] divide-y divide-white/[0.06]">
            {ACHIEVEMENTS.map((item, idx) => {
              const selected = idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    spatialAudio.playConfirm(-0.2);
                  }}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  className={`w-full min-h-[52px] text-left py-4 px-3.5 flex items-center justify-between gap-3 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
                    selected ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"
                  }`}
                >
                  <div className="min-w-0">
                    <span
                      className={`font-mono-tech text-[9px] uppercase tracking-[0.18em] block ${
                        selected ? "text-cyan-300" : "text-zinc-400"
                      }`}
                    >
                      {item.tag} · {item.year}
                    </span>
                    <p
                      className={`font-display text-sm sm:text-base font-medium truncate mt-0.5 ${
                        selected ? "text-white" : "text-zinc-300"
                      }`}
                    >
                      {item.title}
                    </p>
                  </div>
                  <span className="font-mono-tech text-[10px] text-zinc-400 shrink-0">
                    0{idx + 1}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Specimen Plate — First on mobile, Right on desktop */}
          <div className="order-first lg:order-last lg:col-span-6 border border-white/[0.12] bg-[#050505]/94 p-7 sm:p-9 min-h-[280px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: ATELIER_EASE }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em] border-b border-white/[0.08] pb-3.5">
                  <span className="inline-flex items-center gap-1.5 text-cyan-300">
                    <Award size={12} />
                    {active.tag}
                  </span>
                  <span className="text-zinc-400">{active.year}</span>
                </div>

                <div>
                  <p className="font-mono-tech text-xs text-zinc-500 uppercase tracking-[0.16em] mb-2">
                    {active.issuer}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-medium text-white leading-tight">
                    {active.title}
                  </h3>
                </div>

                <p className="text-sm text-zinc-300 leading-relaxed pt-2 border-t border-white/[0.08]">
                  {active.description}
                </p>

                {linkedProject && onSelectProject && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectProject(linkedProject)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-cyan-300 transition-colors"
                    >
                      <span>Open Related System · {linkedProject.title}</span>
                      <ArrowUpRight size={13} />
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
