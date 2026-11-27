"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Command, Mic, MicOff, X } from "lucide-react";
import { CHAMBERS, type ChamberId, type CoreState } from "@/lib/chambers";
import type { VoiceModeStatus } from "@/lib/useVoiceCore";
import AudioControlCluster from "./AudioControlPopover";
import { ATELIER_EASE } from "./ui/MotionPrimitives";

interface NavbarProps {
  activeChamber: ChamberId;
  coreState: CoreState;
  showNavRail: boolean;
  voiceStatus: VoiceModeStatus;
  voiceTranscript: string;
  voiceLastMatched: string;
  voiceNote: string;
  onNavigate: (id: ChamberId) => void;
  onHoverAzimuth: (deg: number | null, pan?: number, el?: HTMLElement | null) => void;
  onOpenCommand: () => void;
  onToggleVoice: () => void;
  onDismissVoiceNote: () => void;
}

/**
 * Interactive AI Core System Navigation floating above the global video layer.
 * Keeps top-center clear of the Hero subject's face at scroll=0, then materializes cleanly.
 */
export default function Navbar({
  activeChamber,
  coreState,
  showNavRail,
  voiceStatus,
  voiceTranscript,
  voiceLastMatched,
  voiceNote,
  onNavigate,
  onHoverAzimuth,
  onOpenCommand,
  onToggleVoice,
  onDismissVoiceNote,
}: NavbarProps) {
  const shouldReduceMotion = useReducedMotion();
  const activeIdx = Math.max(
    0,
    CHAMBERS.findIndex((c) => c.id === activeChamber)
  );
  const current = CHAMBERS[activeIdx] || CHAMBERS[0];
  const isListening = voiceStatus === "listening" || voiceStatus === "processing";

  return (
    <>
      {/* TOP SYSTEM PERIMETER CONTROLS */}
      <header className="fixed top-3.5 inset-x-3 sm:top-5 sm:inset-x-7 z-50 flex items-center justify-between gap-1.5 sm:gap-2 pointer-events-none">
        {/* Return Home Signature */}
        <button
          type="button"
          onClick={() => onNavigate("home")}
          onMouseEnter={(e) => onHoverAzimuth(-90, -0.5, e.currentTarget)}
          onMouseLeave={() => onHoverAzimuth(null)}
          aria-label="Return to 00 Home Aperture"
          className="pointer-events-auto group inline-flex items-center gap-2 sm:gap-2.5 min-h-[40px] sm:min-h-[36px] px-2.5 sm:px-3.5 rounded-full bg-black/80 backdrop-blur-md border border-white/[0.12] hover:border-white/30 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 shrink-0"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              coreState === "shutdown"
                ? "bg-zinc-600"
                : isListening
                  ? "bg-cyan-300 animate-pulse"
                  : "bg-cyan-300/90"
            }`}
          />
          <span className="font-mono-tech text-[9.5px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] uppercase text-white">
            PARIJAAT
          </span>
          <span className="font-mono-tech text-[10px] text-zinc-500 hidden sm:inline">
            {current.code} / 08
          </span>
        </button>

        {/* Full Spatial Audio Mixer, Optional Voice & ⌘K Index */}
        <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 shrink-0">
          <AudioControlCluster placement="top-right" />

          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={
              isListening
                ? "Stop voice navigation"
                : "Activate optional voice navigation"
            }
            aria-pressed={isListening}
            title="Optional Voice Navigation (Requests mic only on click)"
            className={`min-h-[40px] min-w-[40px] sm:min-h-[36px] sm:min-w-0 px-2.5 sm:px-3 rounded-full border inline-flex items-center justify-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
              isListening
                ? "bg-cyan-400/20 border-cyan-300 text-cyan-200 shadow-[0_0_20px_rgba(56,232,255,0.2)]"
                : voiceStatus === "unsupported" || voiceStatus === "denied"
                  ? "bg-black/80 border-amber-400/35 text-amber-300"
                  : "bg-black/80 backdrop-blur-md border-white/[0.14] text-zinc-400 hover:text-white hover:border-white/30"
            }`}
          >
            {isListening ? (
              <Mic size={14} className="animate-pulse text-cyan-300" />
            ) : voiceStatus === "denied" || voiceStatus === "unsupported" ? (
              <MicOff size={14} />
            ) : (
              <Mic size={14} />
            )}
            <span className="hidden sm:inline">
              {isListening ? "Listening" : "Voice"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open System Index and Search"
            className="min-h-[40px] min-w-[40px] sm:min-h-[36px] sm:min-w-0 px-2.5 sm:px-3.5 rounded-full bg-black/80 backdrop-blur-md border border-white/[0.14] hover:border-cyan-400/55 inline-flex items-center justify-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400"
          >
            <Command size={13} className="text-cyan-300" />
            <span className="hidden sm:inline">Index</span>
            <kbd className="hidden md:inline text-[9px] text-zinc-600">⌘K</kbd>
          </button>
        </div>
      </header>

      {/* HONEST VOICE FEEDBACK PANEL */}
      <AnimatePresence>
        {(voiceStatus !== "off" || voiceNote) && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: ATELIER_EASE }}
            role="status"
            aria-live="polite"
            className="fixed top-16 inset-x-3 sm:inset-x-auto sm:top-[68px] sm:right-7 z-50 sm:w-[340px] bg-black/95 backdrop-blur-xl border border-white/[0.14] p-3.5 shadow-2xl pointer-events-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
              <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em]">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isListening ? "bg-cyan-300 animate-pulse" : "bg-amber-300"
                  }`}
                />
                <span className="text-white">
                  {voiceStatus === "requesting"
                    ? "Mic Permission"
                    : voiceStatus === "listening"
                      ? "Voice Command Active"
                      : voiceStatus === "processing"
                        ? "Routing Command"
                        : voiceStatus === "unsupported"
                          ? "Voice Unavailable"
                          : voiceStatus === "denied"
                            ? "Mic Permission Needed"
                            : "Voice Status"}
                </span>
              </div>
              <button
                type="button"
                onClick={isListening ? onToggleVoice : onDismissVoiceNote}
                aria-label="Close voice panel"
                className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            <div className="pt-2 space-y-1.5">
              {voiceTranscript && (
                <p className="font-mono-tech text-[11px] text-white truncate">
                  Heard: &ldquo;{voiceTranscript}&rdquo;
                </p>
              )}
              {voiceLastMatched && (
                <p className="font-mono-tech text-[10px] text-cyan-300">
                  Executed: {voiceLastMatched}
                </p>
              )}
              {voiceNote && (
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  {voiceNote}
                </p>
              )}
              {isListening && (
                <p className="font-mono-tech text-[9px] text-zinc-500 pt-1">
                  Supported commands only (navigation &amp; project opening) · Click Voice to stop.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESKTOP 9-SECTOR SYSTEM MATRIX RAIL (Emerges smoothly on scroll, clear on clean Hero) */}
      <nav
        aria-label="System Sector Navigation"
        aria-hidden={!showNavRail}
        className={`hidden md:flex fixed top-[62px] left-1/2 -translate-x-1/2 z-40 items-center gap-0.5 p-1 rounded-full bg-black/80 backdrop-blur-md border border-white/[0.1] transition-all duration-300 ${
          showNavRail
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        {CHAMBERS.map((ch) => {
          const active = ch.id === activeChamber;
          return (
            <button
              key={ch.id}
              type="button"
              tabIndex={showNavRail ? 0 : -1}
              onClick={() => onNavigate(ch.id)}
              onMouseEnter={(e) => onHoverAzimuth(ch.azimuthDeg, ch.spatialPan, e.currentTarget)}
              onMouseLeave={() => onHoverAzimuth(null)}
              onFocus={(e) => onHoverAzimuth(ch.azimuthDeg, ch.spatialPan, e.currentTarget)}
              onBlur={() => onHoverAzimuth(null)}
              aria-current={active ? "page" : undefined}
              className={`relative px-2.5 lg:px-3 py-1 rounded-full font-mono-tech text-[10px] tracking-[0.1em] uppercase whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
                active
                  ? "text-black font-semibold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="systemSectorActivePill"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white -z-10"
                />
              )}
              <span className={active ? "text-zinc-700 mr-1" : "text-zinc-600 mr-1 hidden xl:inline"}>
                {ch.code}
              </span>
              <span>{ch.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* MOBILE DEDICATED TOUCH SECTOR RAIL */}
      <nav
        aria-label="Mobile System Navigation"
        aria-hidden={!showNavRail}
        className={`md:hidden fixed bottom-4 left-3 right-[142px] z-40 transition-all duration-300 ${
          showNavRail
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-1 p-1 rounded-full bg-black/85 backdrop-blur-md border border-white/[0.14] overflow-x-auto no-scrollbar">
          {CHAMBERS.map((ch) => {
            const active = ch.id === activeChamber;
            return (
              <button
                key={ch.id}
                type="button"
                tabIndex={showNavRail ? 0 : -1}
                onClick={() => onNavigate(ch.id)}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 min-h-[42px] px-3 rounded-full font-mono-tech text-[10px] uppercase tracking-[0.12em] whitespace-nowrap transition-colors ${
                  active
                    ? "bg-white text-black font-semibold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {ch.code} {ch.shortLabel}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
