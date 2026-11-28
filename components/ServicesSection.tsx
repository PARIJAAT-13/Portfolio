"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SERVICES } from "@/lib/portfolio-data";
import type { ChamberId } from "@/lib/chambers";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { spatialAudio } from "@/lib/spatial-audio";

const DELIVERY_PHASES = [
  { step: "01", title: "Problem Framing", detail: "Define bottlenecks, data constraints & success targets." },
  { step: "02", title: "Architecture", detail: "Design models, retrieval stores, schemas & UX together." },
  { step: "03", title: "Iterative Shipping", detail: "Deliver verifiable milestones with tests & clean docs." },
  { step: "04", title: "Handover", detail: "Containerized deploy, security checks & maintainability." },
];

export default function ServicesSection({
  onNavigate,
}: {
  onNavigate: (id: ChamberId) => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>(SERVICES[0].id);
  const [capIdx, setCapIdx] = useState<number>(0);

  return (
    <section
      id="services"
      data-chamber="services"
      aria-labelledby="services-heading"
      className="relative py-20 sm:py-28 px-5 sm:px-8 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto w-full relative z-10 space-y-6">
        {/* Compact Spatial Header */}
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/[0.1] pb-4">
          <h2
            id="services-heading"
            className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-cyan-300"
          >
            05 // Solution Architecture Split
          </h2>
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            Select Domain Monolith to Expand
          </span>
        </div>

        {/* Dynamic Asymmetric Split Tension Blades */}
        <div className="flex flex-col lg:flex-row border border-white/[0.12] bg-[#050505]/92 min-h-[420px]">
          {SERVICES.map((service) => {
            const isExpanded = activeId === service.id;

            return (
              <div
                key={service.id}
                className={`relative transition-all duration-500 ease-out border-b lg:border-b-0 lg:border-r last:border-b-0 last:border-r-0 border-white/[0.08] overflow-hidden ${
                  isExpanded
                    ? "lg:w-[72%] bg-white/[0.025] p-6 sm:p-9"
                    : "lg:w-[28%] bg-black/60 hover:bg-white/[0.02] p-6 sm:p-8 cursor-pointer flex flex-col justify-between"
                }`}
                onClick={() => {
                  if (!isExpanded) {
                    setActiveId(service.id);
                    setCapIdx(0);
                    spatialAudio.playConfirm(service.id === "ai-systems" ? -0.35 : 0.35);
                  }
                }}
                role={!isExpanded ? "button" : undefined}
                tabIndex={!isExpanded ? 0 : undefined}
                onKeyDown={
                  !isExpanded
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveId(service.id);
                          setCapIdx(0);
                        }
                      }
                    : undefined
                }
              >
                {isExpanded ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={service.id}
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, ease: ATELIER_EASE }}
                      className="space-y-6 h-full flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                            Domain {service.index} · Active
                          </span>
                          <span className="font-mono-tech text-[10px] text-zinc-500">
                            {service.businessValue}
                          </span>
                        </div>
                        <h3 className="font-display text-2xl sm:text-4xl font-medium tracking-tight text-white">
                          {service.domain}
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
                          {service.description}
                        </p>
                      </div>

                      {/* Focus-driven capability switcher */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/[0.08] pt-5">
                        <div className="space-y-1.5">
                          {service.capabilities.map((cap, i) => {
                            const active = capIdx === i;
                            return (
                              <button
                                key={cap.title}
                                type="button"
                                onClick={() => {
                                  setCapIdx(i);
                                  spatialAudio.playFocus(0.1);
                                }}
                                className={`w-full text-left py-2 px-3 border-l-2 transition-colors text-xs sm:text-sm font-medium ${
                                  active
                                    ? "border-cyan-300 text-white bg-white/[0.04]"
                                    : "border-white/[0.08] text-zinc-500 hover:text-zinc-200"
                                }`}
                              >
                                {cap.title}
                              </button>
                            );
                          })}
                        </div>

                        <div className="p-4 border border-white/[0.08] bg-black/70 flex flex-col justify-between">
                          <div>
                            <span className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-cyan-300 block mb-2">
                              Capability Focus · 0{capIdx + 1}
                            </span>
                            <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                              {service.capabilities[capIdx]?.detail}
                            </p>
                          </div>
                          <p className="font-mono-tech text-[10px] text-zinc-500 pt-4">
                            {service.tags.slice(0, 5).join(" · ")}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/[0.06]">
                        <span className="font-mono-tech text-[10px] text-zinc-500">
                          {service.headline}
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate("contact")}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-cyan-300 transition-colors"
                        >
                          <span>Start Project Brief</span>
                          <ArrowUpRight size={13} />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                      Domain {service.index}
                    </span>
                    <div className="my-6">
                      <h3 className="font-display text-2xl font-medium text-zinc-300 mb-2">
                        {service.domain}
                      </h3>
                      <p className="text-xs text-zinc-500 leading-relaxed">
                        {service.headline}
                      </p>
                    </div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-cyan-300 inline-flex items-center gap-1.5">
                      <span>Expand Scope</span>
                      <ArrowUpRight size={12} />
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Minimal 4-Phase Process Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
          {DELIVERY_PHASES.map((phase) => (
            <div key={phase.step} className="border-t border-white/[0.1] pt-3">
              <span className="font-mono-tech text-[9px] tracking-[0.2em] text-cyan-300">
                {phase.step}
              </span>
              <h4 className="font-display text-sm font-medium text-white mt-0.5">
                {phase.title}
              </h4>
              <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
                {phase.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
