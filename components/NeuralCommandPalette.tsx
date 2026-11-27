"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Command,
  Compass,
  ExternalLink,
  Search,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { BRAND, PROJECTS, type ProjectItem } from "@/lib/portfolio-data";
import { CHAMBERS as SPATIAL_CHAMBERS, type ChamberId } from "@/lib/chambers";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { spatialAudio } from "@/lib/spatial-audio";

interface NeuralCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onNavigateChamber: (id: ChamberId) => void;
}

const QUICK_ASKS = [
  {
    q: "What flagship AI systems has Parijaat built?",
    a: "CrisisLens AI (multi-agent crisis intelligence with GIS & vision), CivicMind (12 Google ADK agents), F.R.I.D.A.Y. (Kotlin Compose + Gemini SSE assistant), and the 54-model LLM Reliability Ranking framework.",
  },
  {
    q: "Which live websites can I open right now?",
    a: "DISARO (disaro.in), WOMANIA (woman-safety-kohl.vercel.app), and Applied Search Intelligence (parijaat-13.github.io/Flyrank-A.I).",
  },
  {
    q: "Tell me about his FlyRank AI internship.",
    a: "Completed 835+ documented hours (Jul–Sep 2026) across Machine Learning, AI Fluency, and Backend AI tracks—delivering 3/3 accepted capstones including a 3.1× Precision@50 search ranking lift and a recommendation from CEO Alen Malkoc.",
  },
];

export default function NeuralCommandPalette({
  open,
  onClose,
  onSelectProject,
  onNavigateChamber,
}: NeuralCommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeAnswer, setActiveAnswer] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PROJECTS.slice(0, 6);
    return PROJECTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
    );
  }, [query]);

  const filteredChambers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SPATIAL_CHAMBERS;
    return SPATIAL_CHAMBERS.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.shortLabel.toLowerCase().includes(q) ||
        c.code.includes(q)
    );
  }, [query]);

  const jumpTo = (id: ChamberId) => {
    onClose();
    onNavigateChamber(id);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="System Index and Command Search"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[110] flex items-start justify-center p-4 sm:pt-16 bg-black/85 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -12, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: ATELIER_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-xl bg-[#030303] border border-white/[0.14] shadow-[0_24px_80px_rgba(0,0,0,0.95)] overflow-hidden"
          >
            {/* Command Input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08] bg-black">
              <Terminal size={15} className="text-cyan-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to module (00–08), search project or technology..."
                className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close system index"
                className="p-1.5 rounded-md bg-white/[0.05] text-zinc-400 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-4 space-y-5">
              {/* All 9 System Modules */}
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 px-1 mb-2.5">
                  System Coordinates ({SPATIAL_CHAMBERS.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {filteredChambers.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => jumpTo(c.id)}
                      className="text-left px-3 py-2.5 rounded-lg bg-[#050505] border border-white/[0.08] hover:border-cyan-400/50 transition-colors group"
                    >
                      <div className="flex items-center justify-between font-mono-tech text-[9px] text-zinc-500">
                        <span className="text-cyan-300">{c.code}</span>
                        <Compass size={10} className="opacity-0 group-hover:opacity-100 text-cyan-300 transition-opacity" />
                      </div>
                      <p className="text-xs font-medium text-white mt-0.5 truncate">
                        {c.shortLabel}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Concise Quick Briefings */}
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 px-1 mb-2">
                  System Briefings
                </p>
                <div className="space-y-1.5">
                  {QUICK_ASKS.map((item) => (
                    <button
                      key={item.q}
                      type="button"
                      onClick={(e) => {
                        setActiveAnswer(activeAnswer === item.a ? null : item.a);
                        spatialAudio.playConfirm(e.currentTarget);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg bg-[#050505] hover:bg-[#0a0a0a] border border-white/[0.07] transition-colors flex items-center justify-between gap-2"
                    >
                      <span className="text-xs text-zinc-200 flex items-center gap-2">
                        <Sparkles size={12} className="text-cyan-400 shrink-0" />
                        {item.q}
                      </span>
                      <ArrowUpRight size={13} className="text-zinc-500 shrink-0" />
                    </button>
                  ))}
                </div>
                {activeAnswer && (
                  <div className="mt-2.5 p-3.5 rounded-lg bg-[#06080b] border border-cyan-400/25 text-xs text-zinc-200 leading-relaxed">
                    {activeAnswer}
                  </div>
                )}
              </div>

              {/* Deployed Systems Directory -> Enters Transformed Project State */}
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 px-1 mb-2">
                  Orbiting Systems ({filteredProjects.length})
                </p>
                <div className="space-y-1">
                  {filteredProjects.map((project) => (
                    <div
                      key={project.id}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-white/[0.04] transition-colors group"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProject(project);
                        }}
                        className="flex-1 text-left min-w-0"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech text-[10px] text-cyan-400">
                            {project.index}
                          </span>
                          <span className="text-sm font-medium text-white group-hover:text-cyan-300 transition-colors truncate">
                            {project.title}
                          </span>
                          <span className="font-mono-tech text-[9px] text-zinc-500 hidden sm:inline">
                            · {project.category}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 truncate mt-0.5 pl-6">
                          {project.subtitle}
                        </p>
                      </button>

                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white text-black text-[10px] font-semibold hover:bg-cyan-300 transition-colors"
                        >
                          <span>Live</span>
                          <ExternalLink size={10} />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProject(project);
                          }}
                          className="shrink-0 px-2.5 py-1 rounded border border-white/[0.12] text-[10px] text-zinc-300 hover:border-white/30"
                        >
                          Focus
                        </button>
                      )}
                    </div>
                  ))}
                  {filteredProjects.length === 0 && (
                    <div className="py-6 text-center text-xs text-zinc-500 flex flex-col items-center gap-2">
                      <Search size={16} />
                      <span>No matching modules for &ldquo;{query}&rdquo;</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 border-t border-white/[0.08] bg-black flex items-center justify-between text-[10px] font-mono-tech text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <Command size={11} />
                <span>Keys 1–9 · ← / → · ESC</span>
              </span>
              <a
                href={`mailto:${BRAND.email}`}
                className="text-zinc-300 hover:text-cyan-300 transition-colors"
              >
                {BRAND.email}
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
