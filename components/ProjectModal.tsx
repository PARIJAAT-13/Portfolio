"use client";

import { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, X } from "lucide-react";
import { PROJECTS, type ProjectItem } from "@/lib/portfolio-data";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { GitHubIcon } from "./ui/BrandIcons";
import { ProjectVisualShowcase } from "./ProjectVisualShowcase";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSwitchProject?: (project: ProjectItem) => void;
}

/**
 * Immersive Full-Viewport Project Environment Takeover
 * Transforms cleanly over the workspace with keyboard ESC & Prev/Next stepping.
 */
export default function ProjectModal({
  project,
  onClose,
  onSwitchProject,
}: ProjectModalProps) {
  const shouldReduceMotion = useReducedMotion();

  const currentIdx = project
    ? PROJECTS.findIndex((p) => p.id === project.id)
    : -1;

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && onSwitchProject && currentIdx >= 0) {
        onSwitchProject(PROJECTS[(currentIdx + 1) % PROJECTS.length]);
      }
      if (e.key === "ArrowLeft" && onSwitchProject && currentIdx >= 0) {
        onSwitchProject(
          PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length]
        );
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, currentIdx, onClose, onSwitchProject]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, clipPath: "inset(8% 0% 8% 0%)" }
          }
          animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, clipPath: "inset(6% 0% 6% 0%)" }
          }
          transition={{ duration: 0.34, ease: ATELIER_EASE }}
          className="fixed inset-0 z-[100] bg-black/97 backdrop-blur-2xl overflow-y-auto"
        >
          {/* Fixed Environment Top Bar */}
          <div className="sticky top-0 z-30 border-b border-white/[0.08] bg-black/90 backdrop-blur-xl">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                  {project.index} / {String(PROJECTS.length).padStart(2, "0")}
                </span>
                <span className="text-zinc-700">|</span>
                <span className="font-display text-sm font-medium text-white truncate">
                  {project.title}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {onSwitchProject && currentIdx >= 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onSwitchProject(
                          PROJECTS[
                            (currentIdx - 1 + PROJECTS.length) % PROJECTS.length
                          ]
                        )
                      }
                      aria-label="Previous project"
                      className="w-8 h-8 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
                    >
                      <ArrowLeft size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSwitchProject(PROJECTS[(currentIdx + 1) % PROJECTS.length])
                      }
                      aria-label="Next project"
                      className="w-8 h-8 rounded-full border border-white/[0.14] hover:border-cyan-400/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
                    >
                      <ArrowRight size={13} />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Exit project environment"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-xs font-mono-tech text-zinc-200 hover:text-white hover:border-cyan-400/60 transition-colors"
                >
                  <span className="hidden sm:inline">EXIT</span>
                  <X size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Uncluttered Architectural Case Study Canvas */}
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-8">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-cyan-300 block mb-2">
                  {project.category} · {project.highlightLabel}
                </span>
                <h3
                  id="project-modal-title"
                  className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white"
                >
                  {project.title}
                </h3>
                <p className="text-base text-zinc-400 mt-1.5">{project.subtitle}</p>
              </div>

              {(project.githubUrl || project.liveUrl) && (
                <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-cyan-300 transition-colors"
                    >
                      <span>Live Demo</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black border border-white/20 text-white text-xs font-medium hover:border-cyan-400/55 transition-colors"
                    >
                      <GitHubIcon size={13} />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            <ProjectVisualShowcase project={project} inModal />

            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-4xl">
              {project.description}
            </p>

            {/* Hairline Problem / Solution / Stack Split */}
            <div className="grid grid-cols-1 md:grid-cols-2 border-y border-white/[0.1] divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
              <div className="py-6 md:pr-8">
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-2">
                  Problem Space
                </p>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  {project.problem}
                </p>
              </div>
              <div className="py-6 md:pl-8">
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-cyan-300 mb-2">
                  Engineered Solution
                </p>
                <p className="text-sm text-zinc-200 leading-relaxed">
                  {project.solution}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-10">
              <div className="lg:col-span-8">
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-4">
                  Capabilities &amp; Verification
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {project.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed"
                    >
                      <CheckCircle2 size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-8">
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-3">
                  Stack Matrix
                </p>
                <p className="font-mono-tech text-xs text-zinc-300 leading-loose">
                  {project.technologies.join(" · ")}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
