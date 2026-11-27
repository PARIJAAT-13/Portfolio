"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { EXPERIENCES } from "@/lib/portfolio-data";
import type { ChamberId } from "@/lib/chambers";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { spatialAudio } from "@/lib/spatial-audio";

export default function ExperienceSection({
  onNavigate,
}: {
  onNavigate?: (id: ChamberId) => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [expIdx, setExpIdx] = useState<number>(0);
  const [dir, setDir] = useState<1 | -1>(1);

  const activeExp = EXPERIENCES[expIdx] || EXPERIENCES[0];

  const stepExp = (delta: 1 | -1) => {
    setDir(delta);
    spatialAudio.playStep(delta, 0.35);
    setExpIdx((prev) => (prev + delta + EXPERIENCES.length) % EXPERIENCES.length);
  };

  return (
    <section
      id="experience"
      className="relative min-h-[100dvh] pt-28 pb-24 px-5 sm:px-8 flex flex-col justify-center"
    >
      <div className="max-w-6xl mx-auto w-full relative z-10 space-y-7">
        {/* Top Trajectory Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-4">
          <div className="flex items-center gap-4">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-cyan-300">
              03 // Experience Trajectory ({EXPERIENCES.length} Internships)
            </span>
          </div>

          <div className="flex items-center gap-4">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("achievements")}
                className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-zinc-400 hover:text-cyan-300 transition-colors"
              >
                <span>07 Honors &amp; Research</span>
                <ArrowUpRight size={11} />
              </button>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepExp(-1)}
                aria-label="Previous internship"
                className="w-7 h-7 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
              >
                <ArrowLeft size={12} />
              </button>
              <span className="font-mono-tech text-[10px] text-zinc-400 px-1">
                0{expIdx + 1} / 0{EXPERIENCES.length}
              </span>
              <button
                type="button"
                onClick={() => stepExp(1)}
                aria-label="Next internship"
                className="w-7 h-7 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
              >
                <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>

        {/* Focused Role Specimen Chamber */}
        <div className="border border-white/[0.1] bg-black/75 backdrop-blur-md p-6 sm:p-9 min-h-[280px]">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={activeExp.id}
              custom={dir}
              initial={
                shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: dir * 24 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: dir * -20 }
              }
              transition={{ duration: 0.26, ease: ATELIER_EASE }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-cyan-300 block mb-1.5">
                    {activeExp.period} · {activeExp.trackLabel}
                  </span>
                  <h2 className="font-display text-2xl sm:text-4xl font-medium text-white">
                    {activeExp.role}
                  </h2>
                  <p className="text-sm text-zinc-300 mt-1">
                    {activeExp.organization}
                  </p>
                </div>

                {activeExp.credentialId && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.12] font-mono-tech text-[10px] text-zinc-300">
                    <ShieldCheck size={11} className="text-cyan-300" />
                    {activeExp.credentialId}
                  </span>
                )}
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed max-w-3xl">
                {activeExp.summary}
              </p>

              <ul className="space-y-2">
                {activeExp.highlights.map((hl) => (
                  <li
                    key={hl}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300"
                  >
                    <span aria-hidden="true" className="text-cyan-300">
                      /
                    </span>
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>

              <p className="font-mono-tech text-[10px] text-zinc-500 pt-3 border-t border-white/[0.06]">
                {activeExp.technologies.join(" · ")}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Horizontal Vernier Calibrator Track (Desktop & Responsive Grid) */}
        <div className="border-t border-white/[0.12] grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4">
          {EXPERIENCES.map((exp, idx) => {
            const selected = idx === expIdx;
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => {
                  setDir(idx >= expIdx ? 1 : -1);
                  setExpIdx(idx);
                  spatialAudio.playConfirm((idx - 2) * 0.3);
                }}
                className="relative text-left group pt-1 focus:outline-none"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -top-[21px] left-0 w-2.5 h-2.5 rounded-full border transition-all ${
                    selected
                      ? "bg-cyan-300 border-cyan-200 scale-125"
                      : "bg-black border-white/30 group-hover:border-white"
                  }`}
                />
                <span
                  className={`font-mono-tech text-[9px] block ${
                    selected ? "text-cyan-300" : "text-zinc-600"
                  }`}
                >
                  {exp.period}
                </span>
                <p
                  className={`font-display text-xs sm:text-sm font-medium truncate mt-0.5 ${
                    selected ? "text-white" : "text-zinc-400 group-hover:text-white"
                  }`}
                >
                  {exp.organization}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
