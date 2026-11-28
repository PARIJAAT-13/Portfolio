"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { CERTIFICATIONS, type CertificationItem } from "@/lib/portfolio-data";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { spatialAudio } from "@/lib/spatial-audio";

const FILTER_TABS: ("All" | CertificationItem["category"])[] = [
  "All",
  "AI & Agents",
  "Cloud & Foundations",
  "Internships & Practice",
];

export default function CertificationsSection() {
  const shouldReduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<"All" | CertificationItem["category"]>("All");
  const [selectedId, setSelectedId] = useState<string>(CERTIFICATIONS[0].id);

  const visible =
    filter === "All"
      ? CERTIFICATIONS
      : CERTIFICATIONS.filter((c) => c.category === filter);

  const activeCert = visible.find((c) => c.id === selectedId) || visible[0];

  return (
    <section
      id="certifications"
      data-chamber="certifications"
      aria-labelledby="certifications-heading"
      className="relative py-20 sm:py-28 px-5 sm:px-8 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto w-full relative z-10 space-y-6">
        {/* Top Filter Ledger */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-4">
          <div className="flex flex-wrap items-center gap-5">
            <h2
              id="certifications-heading"
              className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-cyan-300"
            >
              06 // Credential Folios
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              {FILTER_TABS.map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setFilter(tab);
                      spatialAudio.playConfirm(-0.35);
                    }}
                    className={`relative pb-1 min-h-[36px] font-mono-tech text-[11px] uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded ${
                      active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {tab}
                    {active && (
                      <motion.span
                        layoutId="archiveFilterRule"
                        transition={{ type: "spring", stiffness: 320, damping: 28 }}
                        className="absolute inset-x-0 bottom-0 h-px bg-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            {visible.length} Verified Folios
          </span>
        </div>

        {/* Archival Split Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Specimen Index (no scroll trap — natural height) */}
          <div className="lg:col-span-7 border-y border-white/[0.08] divide-y divide-white/[0.06]">
            {visible.map((cert, idx) => {
              const selected = activeCert?.id === cert.id;
              return (
                <div key={cert.id} className={selected ? "bg-white/[0.03]" : ""}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(cert.id);
                      spatialAudio.playConfirm(0.2);
                    }}
                    onMouseEnter={() => setSelectedId(cert.id)}
                    className="w-full text-left px-3.5 py-3.5 flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-baseline gap-3.5 min-w-0">
                      <span
                        className={`font-mono-tech text-[10px] shrink-0 ${
                          selected ? "text-cyan-300" : "text-zinc-600"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <h3
                          className={`font-display text-sm sm:text-base font-medium truncate ${
                            selected ? "text-white" : "text-zinc-300"
                          }`}
                        >
                          {cert.title}
                        </h3>
                        <p className="font-mono-tech text-[10px] text-zinc-500 mt-0.5 truncate">
                          {cert.issuer} · {cert.date}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono-tech text-[9px] text-zinc-500 shrink-0 hidden sm:inline uppercase">
                      {cert.category}
                    </span>
                  </button>

                  {selected && (
                    <div className="lg:hidden px-3.5 pb-4 pl-10 space-y-1.5 text-xs text-zinc-300">
                      <p>{cert.highlight}</p>
                      {cert.credentialId && (
                        <p className="font-mono-tech text-[10px] text-cyan-300">
                          ID: {cert.credentialId}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right 5 Cols (Desktop): Archival Editorial Specimen Folio Plate */}
          {activeCert && (
            <div className="hidden lg:flex lg:col-span-5 border border-white/[0.12] bg-[#050505]/94 p-8 min-h-[340px] flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCert.id}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 12, rotateX: 4 }
                  }
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: ATELIER_EASE }}
                  style={{ transformPerspective: 800 }}
                  className="space-y-6 flex-1 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.08]">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                      {activeCert.category}
                    </span>
                    <span className="font-mono-tech text-[11px] text-zinc-400">
                      {activeCert.date}
                    </span>
                  </div>

                  <div>
                    <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-zinc-500 mb-2">
                      {activeCert.issuer}
                    </p>
                    <h4 className="font-display text-2xl sm:text-3xl font-medium text-white leading-snug">
                      {activeCert.title}
                    </h4>
                  </div>

                  <p className="text-sm text-zinc-300 leading-[1.75]">
                    {activeCert.highlight}
                  </p>

                  <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                      <ShieldCheck size={12} className="text-cyan-300" />
                      Verified Credential
                    </span>
                    {activeCert.credentialId && (
                      <span className="font-mono-tech text-[11px] text-white">
                        {activeCert.credentialId}
                      </span>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
