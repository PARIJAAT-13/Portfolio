"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { spatialAudio } from "@/lib/spatial-audio";

const FOCUS_LENSES = [
  {
    id: "ml",
    phrase: "AI & ML pipelines",
    code: "01 // APPLIED ML",
    metric: "Precision@50: 0.740 (3.1× Lift)",
    insight:
      "Reproducible ranking pipelines and local 54-LLM evaluation matrices engineered to hold up outside notebooks.",
    evidence: "Verified across FlyRank ML-11 (30K pages / 32 clients) & 920+ automated benchmark tests.",
  },
  {
    id: "agents",
    phrase: "autonomous agent systems",
    code: "02 // AGENTIC WORKFLOWS",
    metric: "12-Agent Google ADK · FAISS + Ollama",
    insight:
      "Deterministic multi-agent orchestration, Pydantic tool schemas, and private RAG knowledge engines.",
    evidence: "Deployed across CrisisLens AI, CivicMind, and F.R.I.D.A.Y. Assistant.",
  },
  {
    id: "web",
    phrase: "full-stack web platforms",
    code: "03 // PRODUCTION WEB",
    metric: "Next.js 16 · FastAPI · PostgreSQL",
    insight:
      "End-to-end digital platforms—spanning schema modeling, HMAC security, UPI checkout flows, and craft UI.",
    evidence: "Live across DISARO (disaro.in), WOMANIA, and Aarogrya-Seva.",
  },
  {
    id: "reliability",
    phrase: "reliable software",
    code: "04 // VERIFIED CRAFT",
    metric: "835+ Internship Hours · 3/3 Capstones",
    insight:
      "B.Tech CSE (AI & ML, 2027) engineer focused on bridging frontier research with real production reliability.",
    evidence: "Endorsed by FlyRank CEO LOR, EdXcellence Outstanding Performance, and CASEQUEST IITR Finals.",
  },
];

export default function AboutSection() {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>("ml");

  const active = FOCUS_LENSES.find((l) => l.id === activeId) || FOCUS_LENSES[0];

  const renderTrigger = (id: string) => {
    const lens = FOCUS_LENSES.find((l) => l.id === id)!;
    const isActive = activeId === id;
    return (
      <button
        type="button"
        onMouseEnter={() => setActiveId(id)}
        onFocus={() => setActiveId(id)}
        onClick={() => setActiveId(id)}
        className={`relative inline font-editorial italic font-normal transition-colors duration-200 border-b ${
          isActive
            ? "text-cyan-300 border-cyan-300"
            : "text-white border-white/25 hover:text-cyan-200 hover:border-cyan-300/60"
        }`}
      >
        {lens.phrase}
      </button>
    );
  };

  return (
    <section
      id="about"
      data-chamber="about"
      aria-labelledby="about-heading"
      className="relative py-20 sm:py-28 px-5 sm:px-8 scroll-mt-16"
    >
      <div className="max-w-5xl mx-auto w-full relative z-10 space-y-12">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-zinc-400 block">
          01 // Interactive Manifesto — Select Highlighted Concepts
        </span>

        {/* Progressive Revelation Manifesto Canvas */}
        <h2
          id="about-heading"
          className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-medium tracking-[-0.025em] text-zinc-400 leading-[1.16]"
        >
          Taking intelligence beyond isolated notebooks—engineering{" "}
          {renderTrigger("ml")}, {renderTrigger("agents")}, and{" "}
          {renderTrigger("web")} into {renderTrigger("reliability")}.
        </h2>

        {/* Dynamic Context Reveal Strip */}
        <div className="border-t border-white/[0.12] pt-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Quick Index Selector Tabs */}
          <div className="md:col-span-4 flex flex-row md:flex-col gap-3 overflow-x-auto pb-2 md:pb-0">
            {FOCUS_LENSES.map((lens, idx) => {
              const selected = lens.id === activeId;
              return (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => {
                    setActiveId(lens.id);
                    spatialAudio.playConfirm((idx - 1.5) * 0.28);
                  }}
                  className={`text-left shrink-0 min-h-[38px] py-1 transition-colors font-mono-tech text-[11px] uppercase tracking-[0.16em] focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded ${
                    selected ? "text-cyan-300" : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")} · {lens.phrase}
                </button>
              );
            })}
          </div>

          {/* Morphing Detail Focus Panel */}
          <div className="md:col-span-8 bg-[#050505]/92 border border-white/[0.1] p-6 sm:p-8 min-h-[170px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 8, filter: "blur(6px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: ATELIER_EASE }}
                className="space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                    {active.code}
                  </span>
                  <span className="font-mono-tech text-[11px] text-white">
                    {active.metric}
                  </span>
                </div>
                <p className="font-display text-lg sm:text-xl text-white leading-snug">
                  {active.insight}
                </p>
                <p className="font-mono-tech text-[11px] text-zinc-400">
                  {active.evidence}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Single-Line Proof Footer */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-white/[0.08] pt-6 font-mono-tech text-[11px]">
          <div>
            <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Education</span>
            <span className="text-zinc-200 mt-1 block">B.Tech CSE (AI &amp; ML) · 2027</span>
          </div>
          <div>
            <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Internship</span>
            <span className="text-zinc-200 mt-1 block">FlyRank AI · 835+ Hours</span>
          </div>
          <div>
            <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Honors</span>
            <span className="text-zinc-200 mt-1 block">CASEQUEST · IIT Roorkee Finals</span>
          </div>
          <div>
            <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">Research</span>
            <span className="text-zinc-200 mt-1 block">54-LLM Reliability Suite</span>
          </div>
        </div>
      </div>
    </section>
  );
}
