"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import {
  BRAND,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from "@/lib/portfolio-data";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { GitHubIcon } from "./ui/BrandIcons";
import { ProjectVisualShowcase } from "./ProjectVisualShowcase";
import { spatialAudio } from "@/lib/spatial-audio";

const CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "AI & Agents",
  "ML & Research",
  "Web Platforms",
];

/**
 * Calibrated spatial orbital coordinates (on 1000x480 SVG/space stage)
 * arranged neatly around the central AI Core sanctuary at (500, 240)
 * so sibling modules remain understandable and never overlap.
 */
const ORBIT_COORDS: { x: number; y: number; ring: "inner" | "outer"; azDeg: number; pan: number }[] = [
  { x: 265, y: 120, ring: "inner", azDeg: -145, pan: -0.55 },
  { x: 735, y: 120, ring: "inner", azDeg: -35, pan: 0.55 },
  { x: 265, y: 360, ring: "inner", azDeg: 145, pan: -0.55 },
  { x: 735, y: 360, ring: "inner", azDeg: 35, pan: 0.55 },
  { x: 135, y: 58, ring: "outer", azDeg: -158, pan: -0.75 },
  { x: 865, y: 58, ring: "outer", azDeg: -22, pan: 0.75 },
  { x: 105, y: 240, ring: "outer", azDeg: 180, pan: -0.8 },
  { x: 895, y: 240, ring: "outer", azDeg: 0, pan: 0.8 },
  { x: 135, y: 422, ring: "outer", azDeg: 158, pan: -0.75 },
  { x: 865, y: 422, ring: "outer", azDeg: 22, pan: 0.75 },
];

interface ProjectsSectionProps {
  focusedProjectId: string | null;
  onFocusProject: (project: ProjectItem | null, pan?: number) => void;
  onHoverAzimuth: (deg: number | null, pan?: number) => void;
}

export default function ProjectsSection({
  focusedProjectId,
  onFocusProject,
  onHoverAzimuth,
}: ProjectsSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<"All" | ProjectCategory>("All");
  const [previewId, setPreviewId] = useState<string>(PROJECTS[0].id);
  const [detailTab, setDetailTab] = useState<"overview" | "architecture">("overview");

  const focusedProject = focusedProjectId
    ? PROJECTS.find((p) => p.id === focusedProjectId) || null
    : null;

  const visibleProjects =
    filter === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  const previewIdx = Math.max(
    0,
    visibleProjects.findIndex((p) => p.id === previewId)
  );
  const activePreview = visibleProjects[previewIdx] || visibleProjects[0] || PROJECTS[0];

  const focusedIdx = focusedProject
    ? PROJECTS.findIndex((p) => p.id === focusedProject.id)
    : -1;

  const stepPreview = (delta: -1 | 1) => {
    if (!visibleProjects.length) return;
    const next =
      (previewIdx + delta + visibleProjects.length) % visibleProjects.length;
    const target = visibleProjects[next];
    setPreviewId(target.id);
    const orbitIdx = PROJECTS.findIndex((p) => p.id === target.id);
    const coord = ORBIT_COORDS[orbitIdx];
    spatialAudio.playStep(delta, coord?.pan ?? 0);
    if (coord) onHoverAzimuth(coord.azDeg, coord.pan);
  };

  const stepFocused = (delta: -1 | 1) => {
    if (focusedIdx < 0) return;
    const next = (focusedIdx + delta + PROJECTS.length) % PROJECTS.length;
    const target = PROJECTS[next];
    const coord = ORBIT_COORDS[next];
    spatialAudio.playStep(delta, coord?.pan ?? 0);
    onFocusProject(target, coord?.pan ?? 0);
  };

  return (
    <section
      id="work"
      data-chamber="work"
      aria-labelledby="work-heading"
      className="relative py-20 sm:py-28 px-5 sm:px-8 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto w-full relative z-10">
        <AnimatePresence mode="wait">
          {/* STATE A: ORBITAL CONSTELLATION EXPLORER */}
          {!focusedProject ? (
            <motion.div
              key="orbital-constellation"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.34, ease: ATELIER_EASE }}
              className="space-y-5"
            >
              {/* Constellation Header & Category Filter */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-3.5">
                <div className="flex flex-wrap items-center gap-5">
                  <h2
                    id="work-heading"
                    className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-cyan-300"
                  >
                    02 // Orbiting Project Modules
                  </h2>
                  <div className="flex flex-wrap items-center gap-3.5">
                    {CATEGORIES.map((cat) => {
                      const active = filter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setFilter(cat);
                            spatialAudio.playConfirm(-0.35);
                            const matching =
                              cat === "All"
                                ? PROJECTS
                                : PROJECTS.filter((p) => p.category === cat);
                            if (matching[0]) setPreviewId(matching[0].id);
                          }}
                          className={`relative pb-1 min-h-[34px] font-mono-tech text-[10px] uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded ${
                            active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          {cat}
                          {active && (
                            <motion.span
                              layoutId="orbitCategoryRule"
                              className="absolute inset-x-0 bottom-0 h-px bg-cyan-300"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={BRAND.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-zinc-400 hover:text-white transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded px-1"
                  >
                    <GitHubIcon size={12} />
                    <span>GitHub</span>
                  </a>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepPreview(-1)}
                      aria-label="Previous orbital module"
                      className="w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <ArrowLeft size={12} />
                    </button>
                    <span className="font-mono-tech text-[10px] text-zinc-400 px-1">
                      {activePreview.index} / 10
                    </span>
                    <button
                      type="button"
                      onClick={() => stepPreview(1)}
                      aria-label="Next orbital module"
                      className="w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              </div>

              {/* DESKTOP SPATIAL ORBITAL CONSTELLATION (svg rings + non-overlapping modules + centered focus lens) */}
              <div className="hidden lg:block relative w-full h-[500px] border border-white/[0.08] bg-[#040404]/90 overflow-hidden">
                {/* Orbital Paths & Dynamic Core Connection Beam SVG */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 1000 480"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <ellipse
                    cx="500"
                    cy="240"
                    rx="255"
                    ry="142"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeDasharray="4 6"
                  />
                  <ellipse
                    cx="500"
                    cy="240"
                    rx="412"
                    ry="205"
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                  />
                  {/* Tether beam from AI Core center (500,240) to active previewed orbital node */}
                  {(() => {
                    const idx = PROJECTS.findIndex((p) => p.id === activePreview.id);
                    const c = ORBIT_COORDS[idx >= 0 ? idx : 0];
                    return (
                      <line
                        x1="500"
                        y1="240"
                        x2={c.x}
                        y2={c.y}
                        stroke="rgba(56, 232, 255, 0.55)"
                        strokeWidth="1.25"
                      />
                    );
                  })()}
                </svg>

                {/* All 10 Orbiting Project Nodes — Always legible without hover */}
                {PROJECTS.map((proj, idx) => {
                  const coord = ORBIT_COORDS[idx] || ORBIT_COORDS[0];
                  const matchesFilter =
                    filter === "All" || proj.category === filter;
                  const isActive = activePreview.id === proj.id;

                  return (
                    <button
                      key={proj.id}
                      type="button"
                      disabled={!matchesFilter}
                      onMouseEnter={() => {
                        if (!matchesFilter) return;
                        setPreviewId(proj.id);
                        spatialAudio.playProjectHover(coord.pan, idx);
                        onHoverAzimuth(coord.azDeg, coord.pan);
                      }}
                      onFocus={() => {
                        if (!matchesFilter) return;
                        setPreviewId(proj.id);
                        spatialAudio.playProjectHover(coord.pan, idx);
                        onHoverAzimuth(coord.azDeg, coord.pan);
                      }}
                      onMouseLeave={() => onHoverAzimuth(null)}
                      onClick={() => onFocusProject(proj, coord.pan)}
                      style={{
                        left: `${(coord.x / 1000) * 100}%`,
                        top: `${(coord.y / 480) * 100}%`,
                      }}
                      className={`group absolute -translate-x-1/2 -translate-y-1/2 w-[178px] text-left px-3 py-2 border transition-all duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
                        !matchesFilter
                          ? "opacity-15 border-white/[0.04] bg-black/40 cursor-not-allowed"
                          : isActive
                            ? "z-20 opacity-100 border-cyan-300/75 bg-black/95 shadow-[0_0_24px_rgba(56,232,255,0.16)] scale-[1.03]"
                            : "z-10 opacity-75 hover:opacity-100 border-white/[0.12] bg-black/80 hover:border-white/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`font-mono-tech text-[9px] ${
                            isActive ? "text-cyan-300" : "text-zinc-500"
                          }`}
                        >
                          {proj.index} · {proj.category.split(" ")[0]}
                        </span>
                        {proj.liveUrl && (
                          <span
                            title="Live deployment"
                            className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
                          />
                        )}
                      </div>
                      <p className="font-display text-xs font-medium text-white truncate mt-0.5">
                        {proj.title}
                      </p>
                    </button>
                  );
                })}

                {/* Centered Core Focus Readout Panel (Transforms directly into Inspection State on Click) */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[335px] bg-black/95 border border-white/[0.16] p-5 text-center space-y-3 shadow-2xl">
                  <span className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-cyan-300 block">
                    {activePreview.index} · {activePreview.highlightLabel}
                  </span>
                  <h3 className="font-display text-xl font-medium text-white leading-tight">
                    {activePreview.title}
                  </h3>
                  <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2">
                    {activePreview.description}
                  </p>
                  <p className="font-mono-tech text-[9px] text-zinc-500 truncate">
                    {activePreview.technologies.slice(0, 4).join(" · ")}
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const i = PROJECTS.findIndex((p) => p.id === activePreview.id);
                        onFocusProject(activePreview, ORBIT_COORDS[i]?.pan ?? 0);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-black text-[11px] font-semibold hover:bg-cyan-300 transition-colors"
                    >
                      <span>Focus System</span>
                      <ArrowUpRight size={12} />
                    </button>
                    {activePreview.liveUrl && (
                      <a
                        href={activePreview.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/20 text-[11px] text-zinc-200 hover:border-cyan-400/55 transition-colors"
                      >
                        <span>Live</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* MOBILE & TABLET ADAPTED RADIAL INDEX (Zero Tiny Targets) */}
              <div className="lg:hidden space-y-4">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {visibleProjects.map((proj, mIdx) => {
                    const active = activePreview.id === proj.id;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => {
                          setPreviewId(proj.id);
                          spatialAudio.playProjectHover(0, mIdx);
                        }}
                        className={`shrink-0 min-h-[40px] px-3.5 rounded-full font-mono-tech text-[10px] uppercase tracking-wider border transition-colors ${
                          active
                            ? "bg-white text-black border-white font-semibold"
                            : "bg-black/75 text-zinc-400 border-white/[0.12] hover:text-white"
                        }`}
                      >
                        {proj.index} · {proj.title}
                      </button>
                    );
                  })}
                </div>

                <div className="border border-white/[0.12] bg-[#050505]/94 p-5 space-y-4">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] text-cyan-300">
                    <span>{activePreview.highlightLabel}</span>
                    <span className="text-zinc-500">{activePreview.category}</span>
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-medium text-white">
                      {activePreview.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">{activePreview.subtitle}</p>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {activePreview.description}
                  </p>
                  <p className="font-mono-tech text-[10px] text-zinc-500">
                    {activePreview.technologies.join(" · ")}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => onFocusProject(activePreview, 0)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-cyan-300 transition-colors"
                    >
                      <span>Inspect System</span>
                      <ArrowUpRight size={13} />
                    </button>
                    {activePreview.liveUrl && (
                      <a
                        href={activePreview.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/20 text-xs text-white"
                      >
                        <span>Live Demo</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                    {activePreview.githubUrl && (
                      <a
                        href={activePreview.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-zinc-300"
                      >
                        <GitHubIcon size={13} />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Keyboard / Accessible Sequential Strip Below Orbital Canvas (Desktop) */}
              <div className="hidden lg:flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono-tech text-[10px] text-zinc-500">
                <span>Click any orbital module or central lens to transform workspace into full system inspection.</span>
                <span>{visibleProjects.length} Active Nodes Shown</span>
              </div>
            </motion.div>
          ) : (
            /* STATE B: TRANSFORMED PROJECT INSPECTION ENVIRONMENT (NOT A GENERIC POPUP) */
            <motion.div
              key={`focus-${focusedProject.id}`}
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, clipPath: "inset(4% 0% 4% 0%)" }
              }
              animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.34, ease: ATELIER_EASE }}
              className="space-y-6"
            >
              {/* Top Orbit Return & Module Switcher Rail */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] pb-3.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onFocusProject(null)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.14] hover:border-cyan-400/55 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-white transition-colors"
                  >
                    <RotateCcw size={11} />
                    <span>Return to Orbit</span>
                  </button>
                  <span className="font-mono-tech text-[10px] text-cyan-300">
                    SYSTEM {focusedProject.index} / 10
                  </span>
                </div>

                {/* Sibling Constellation Switcher */}
                <div className="hidden md:flex items-center gap-1">
                  {PROJECTS.map((proj, idx) => {
                    const active = proj.id === focusedProject.id;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => {
                          setDetailTab("overview");
                          onFocusProject(proj, ORBIT_COORDS[idx]?.pan ?? 0);
                        }}
                        title={proj.title}
                        className={`px-2 py-1 font-mono-tech text-[10px] rounded transition-colors ${
                          active
                            ? "bg-white text-black font-semibold"
                            : "text-zinc-500 hover:text-white"
                        }`}
                      >
                        {proj.index}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDetailTab("overview");
                      stepFocused(-1);
                    }}
                    aria-label="Previous project"
                    className="w-8 h-8 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailTab("overview");
                      stepFocused(1);
                    }}
                    aria-label="Next project"
                    className="w-8 h-8 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
                  >
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>

              {/* Transformed Inspection Composition */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Visual Stage Left/Top */}
                <div className="lg:col-span-7">
                  <ProjectVisualShowcase project={focusedProject} inModal />
                </div>

                {/* Condensed Editorial Spec Panel Right */}
                <div className="lg:col-span-5 bg-[#050505]/94 border border-white/[0.12] p-6 space-y-5">
                  <div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-cyan-300 block mb-1.5">
                      {focusedProject.category} · {focusedProject.highlightLabel}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-medium text-white">
                      {focusedProject.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                      {focusedProject.subtitle}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {focusedProject.description}
                  </p>

                  {/* Action Links (Preserved Live & GitHub links) */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {focusedProject.liveUrl && (
                      <a
                        href={focusedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-cyan-300 transition-colors"
                      >
                        <span>Live Demo</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                    {focusedProject.githubUrl && (
                      <a
                        href={focusedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/20 text-white text-xs font-medium hover:border-cyan-400/55 transition-colors"
                      >
                        <GitHubIcon size={13} />
                        <span>GitHub Repo</span>
                      </a>
                    )}
                  </div>

                  {/* Progressive Disclosure Switcher */}
                  <div className="border-t border-white/[0.08] pt-4 space-y-4">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setDetailTab("overview");
                          spatialAudio.playConfirm(0.2);
                        }}
                        className={`font-mono-tech text-[10px] uppercase tracking-[0.16em] pb-1 border-b transition-colors ${
                          detailTab === "overview"
                            ? "text-white border-cyan-300"
                            : "text-zinc-500 border-transparent hover:text-zinc-300"
                        }`}
                      >
                        Problem &amp; Solution
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDetailTab("architecture");
                          spatialAudio.playConfirm(0.35);
                        }}
                        className={`font-mono-tech text-[10px] uppercase tracking-[0.16em] pb-1 border-b transition-colors ${
                          detailTab === "architecture"
                            ? "text-white border-cyan-300"
                            : "text-zinc-500 border-transparent hover:text-zinc-300"
                        }`}
                      >
                        Capabilities ({focusedProject.features.length})
                      </button>
                    </div>

                    {detailTab === "overview" ? (
                      <div className="space-y-3 text-xs leading-relaxed">
                        <div>
                          <span className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-zinc-500 block mb-1">
                            Challenge
                          </span>
                          <p className="text-zinc-300">{focusedProject.problem}</p>
                        </div>
                        <div>
                          <span className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-cyan-300 block mb-1">
                            Architecture
                          </span>
                          <p className="text-zinc-200">{focusedProject.solution}</p>
                        </div>
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {focusedProject.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-xs text-zinc-300 leading-relaxed"
                          >
                            <CheckCircle2
                              size={12}
                              className="text-cyan-400 shrink-0 mt-0.5"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="pt-3 border-t border-white/[0.06]">
                      <span className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-zinc-500 block mb-1.5">
                        Technologies
                      </span>
                      <p className="font-mono-tech text-[11px] text-zinc-300 leading-relaxed">
                        {focusedProject.technologies.join(" · ")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
