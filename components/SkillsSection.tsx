"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS, SKILL_CATEGORIES, type ProjectItem } from "@/lib/portfolio-data";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { spatialAudio } from "@/lib/spatial-audio";

const CLUSTER_POSITIONS = [
  { x: 16, y: 12 },
  { x: 16, y: 27 },
  { x: 16, y: 42 },
  { x: 16, y: 58 },
  { x: 16, y: 73 },
  { x: 16, y: 88 },
];

export default function SkillsSection({
  onSelectProject,
}: {
  onSelectProject: (project: ProjectItem) => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [activeClusterId, setActiveClusterId] = useState<string>(SKILL_CATEGORIES[0].id);
  const [selectedSkill, setSelectedSkill] = useState<string>("Machine Learning");

  const activeClusterIdx = Math.max(
    0,
    SKILL_CATEGORIES.findIndex((c) => c.id === activeClusterId)
  );
  const activeCluster = SKILL_CATEGORIES[activeClusterIdx] || SKILL_CATEGORIES[0];

  const matchingProjects = useMemo(() => {
    const token = selectedSkill.toLowerCase();
    return PROJECTS.filter(
      (p) =>
        p.technologies.some(
          (t) => t.toLowerCase().includes(token) || token.includes(t.toLowerCase())
        ) ||
        p.description.toLowerCase().includes(token) ||
        p.solution.toLowerCase().includes(token)
    );
  }, [selectedSkill]);

  // Cross-domain ecosystems sharing systems with the selected technology
  const relatedClusters = useMemo(() => {
    if (matchingProjects.length === 0) return [];
    const projTokens = new Set(
      matchingProjects.flatMap((p) => p.technologies.map((t) => t.toLowerCase()))
    );
    return SKILL_CATEGORIES.filter(
      (c) =>
        c.id !== activeCluster.id &&
        c.items.some((item) => projTokens.has(item.toLowerCase()))
    );
  }, [activeCluster.id, matchingProjects]);

  const activeAnchorY = CLUSTER_POSITIONS[activeClusterIdx]?.y ?? 20;

  return (
    <section
      id="skills"
      data-chamber="skills"
      aria-labelledby="skills-heading"
      className="relative py-20 sm:py-28 px-5 sm:px-8 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto w-full relative z-10 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/[0.1] pb-4">
          <h2
            id="skills-heading"
            className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-cyan-300"
          >
            04 // Interactive Technical Ecosystem Graph
          </h2>
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            Domain · Nodes · Cross-Linked Systems
          </span>
        </div>

        {/* 3-Zone Connected Ecosystem Topology */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 border border-white/[0.1] bg-[#050505]/92 overflow-hidden">
          {/* Desktop SVG Hairline Graph Connector Layer bridging Domains <-> Core Technology <-> Live Systems */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-0"
          >
            <path
              d={`M 33 ${activeAnchorY} C 42 ${activeAnchorY}, 42 50, 50 50`}
              fill="none"
              stroke="rgba(56, 232, 255, 0.35)"
              strokeWidth="0.35"
            />
            {matchingProjects.slice(0, 5).map((_, i) => {
              const targetY = 18 + i * 16;
              return (
                <path
                  key={i}
                  d={`M 66 50 C 74 50, 74 ${targetY}, 84 ${targetY}`}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.22)"
                  strokeWidth="0.3"
                  strokeDasharray="1.2 1.2"
                />
              );
            })}
          </svg>

          {/* Zone 1: 6 Core Disciplines */}
          <div className="relative z-10 lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/[0.08] divide-y divide-white/[0.06]">
            {SKILL_CATEGORIES.map((cat) => {
              const selected = cat.id === activeCluster.id;
              const crossLinked = relatedClusters.some((r) => r.id === cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveClusterId(cat.id);
                    setSelectedSkill(cat.items[0]);
                    spatialAudio.playConfirm(-0.45);
                  }}
                  onMouseEnter={() => {
                    setActiveClusterId(cat.id);
                    if (!cat.items.includes(selectedSkill)) {
                      setSelectedSkill(cat.items[0]);
                    }
                  }}
                  className={`relative w-full min-h-[44px] text-left px-5 py-3.5 transition-colors flex items-center justify-between gap-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
                    selected ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"
                  }`}
                >
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 bottom-0 w-[2px] bg-cyan-300"
                    />
                  )}
                  <div className="min-w-0">
                    <span
                      className={`font-mono-tech text-[9px] uppercase tracking-[0.2em] block ${
                        selected
                          ? "text-cyan-300"
                          : crossLinked
                            ? "text-zinc-300"
                            : "text-zinc-400"
                      }`}
                    >
                      Cluster {cat.index}
                      {crossLinked ? " · Coupled" : ""}
                    </span>
                    <h3
                      className={`font-display text-sm sm:text-base font-medium ${
                        selected ? "text-white" : "text-zinc-300"
                      }`}
                    >
                      {cat.title}
                    </h3>
                  </div>
                  <span className="font-mono-tech text-[10px] text-zinc-400">
                    {cat.items.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Zone 2: Spatial Weighted Technology Nodes */}
          <div className="relative z-10 lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 block mb-1">
                {activeCluster.title}
              </span>
              <p className="text-xs text-zinc-400 mb-6">{activeCluster.subtitle}</p>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCluster.id}
                  initial={
                    shouldReduceMotion ? { opacity: 1 } : { opacity: 0, filter: "blur(6px)" }
                  }
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
                  transition={{ duration: 0.22, ease: ATELIER_EASE }}
                  className="flex flex-wrap items-baseline gap-x-5 gap-y-3"
                >
                  {activeCluster.items.map((skill, idx) => {
                    const active = selectedSkill === skill;
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => {
                          setSelectedSkill(skill);
                          spatialAudio.playConfirm(0);
                        }}
                        onMouseEnter={() => setSelectedSkill(skill)}
                        className={`relative text-left transition-all ${
                          idx < 2
                            ? "font-display text-xl sm:text-[1.45rem] font-medium tracking-tight"
                            : "font-display text-sm sm:text-base font-normal"
                        } ${
                          active
                            ? "text-cyan-300"
                            : "text-zinc-300 hover:text-white"
                        }`}
                      >
                        {skill}
                        {active && (
                          <motion.span
                            layoutId="activeSkillUnderline"
                            className="absolute inset-x-0 -bottom-0.5 h-px bg-cyan-300"
                          />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="pt-6 border-t border-white/[0.06] mt-6 space-y-1">
              <p className="font-mono-tech text-[10px] text-zinc-500">
                Active Node: <span className="text-white">{selectedSkill}</span>
              </p>
              {relatedClusters.length > 0 && (
                <p className="font-mono-tech text-[9px] text-zinc-600 truncate">
                  Bridges with {relatedClusters.map((r) => r.title).join(" · ")}
                </p>
              )}
            </div>
          </div>

          {/* Zone 3: Connected Systems -> Jumps Straight Into Project Focus */}
          <div className="relative z-10 lg:col-span-4 p-6 sm:p-7 flex flex-col justify-between bg-[#030303]/85">
            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-cyan-300 block mb-4">
                Deployed Systems ({matchingProjects.length})
              </span>

              {matchingProjects.length > 0 ? (
                <div className="divide-y divide-white/[0.06]">
                  {matchingProjects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onSelectProject(proj)}
                      className="group w-full text-left py-2.5 flex items-center justify-between gap-2 hover:pl-1.5 transition-all"
                    >
                      <div className="min-w-0">
                        <span className="font-mono-tech text-[9px] text-zinc-500 block">
                          {proj.index} · {proj.category}
                        </span>
                        <span className="font-display text-sm font-medium text-white group-hover:text-cyan-300 truncate block">
                          {proj.title}
                        </span>
                      </div>
                      <ArrowUpRight
                        size={13}
                        className="text-zinc-600 group-hover:text-cyan-300 shrink-0"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Used across core research pipelines, cloud infrastructure workflows, and analytical environments. Select any neighboring technology node to inspect coupled systems.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
