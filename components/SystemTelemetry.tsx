"use client";

import { Power } from "lucide-react";
import { CHAMBERS, type ChamberId, type CoreState } from "@/lib/chambers";
import type { VoiceModeStatus } from "@/lib/useVoiceCore";

interface SystemTelemetryProps {
  coreState: CoreState;
  activeChamber: ChamberId;
  focusedProjectTitle?: string;
  visitedCount: number;
  spatialAudioEnabled: boolean;
  voiceStatus: VoiceModeStatus;
  voiceAmplitude: number;
  visible: boolean;
  onToggleStandby: () => void;
}

const STATE_LABELS: Record<CoreState, string> = {
  awakening: "AWAKENING",
  idle: "IDLE",
  listening: "LISTENING",
  processing: "PROCESSING",
  exploring: "EXPLORING",
  transitioning: "TRANSITIONING",
  active: "ACTIVE LOCK",
  shutdown: "STANDBY",
};

/**
 * Contextual interface telemetry anchored strictly to genuine session/DOM state.
 * Never displays fabricated hardware temperatures, fake GPU/CPU numbers, or synthetic logs.
 */
export default function SystemTelemetry({
  coreState,
  activeChamber,
  focusedProjectTitle,
  visitedCount,
  spatialAudioEnabled,
  voiceStatus,
  voiceAmplitude,
  visible,
  onToggleStandby,
}: SystemTelemetryProps) {
  const current = CHAMBERS.find((c) => c.id === activeChamber) || CHAMBERS[0];
  const isStandby = coreState === "shutdown";
  const isListening = voiceStatus === "listening" || voiceStatus === "processing";

  return (
    <aside
      aria-label="Live interface telemetry"
      aria-hidden={!visible}
      className={`hidden md:flex fixed bottom-6 left-7 z-40 items-center gap-3.5 px-3.5 py-2 rounded-full bg-black/75 backdrop-blur-md border border-white/[0.1] transition-all duration-300 ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-3 pointer-events-none"
      }`}
    >
      {/* Core State Indicator + Standby Switch */}
      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={onToggleStandby}
        title={isStandby ? "Wake AI Core" : "Rest AI Core to Standby"}
        aria-label={isStandby ? "Wake AI Core" : "Put AI Core into Standby"}
        aria-pressed={isStandby}
        className="group inline-flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.16em] uppercase text-zinc-300 hover:text-white transition-colors"
      >
        <span
          className={`w-1.5 h-1.5 rounded-full transition-colors ${
            isStandby
              ? "bg-zinc-600"
              : coreState === "listening" || coreState === "processing"
                ? "bg-cyan-300 animate-pulse"
                : coreState === "active"
                  ? "bg-cyan-300"
                  : "bg-white/80"
          }`}
        />
        <span className={coreState === "listening" ? "text-cyan-300" : ""}>
          {STATE_LABELS[coreState]}
        </span>
        <Power size={10} className="text-zinc-600 group-hover:text-cyan-300 transition-colors" />
      </button>

      <span aria-hidden="true" className="w-px h-3 bg-white/[0.12]" />

      {/* Active Environment / Project */}
      <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-zinc-400 max-w-[190px] truncate">
        {current.code} · {focusedProjectTitle || current.shortLabel}
      </span>

      <span aria-hidden="true" className="w-px h-3 bg-white/[0.12]" />

      {/* Authentic Session Exploration Counter */}
      <span
        className="font-mono-tech text-[10px] text-zinc-500"
        title="Modules explored in current session"
      >
        {visitedCount}/{CHAMBERS.length}
      </span>

      {/* Live Microphone Amplitude Visualizer when Voice is active, or Audio Signal State */}
      {isListening ? (
        <div
          aria-label="Live microphone amplitude"
          className="flex items-end gap-[2px] h-3 pl-1"
        >
          {[0.35, 0.7, 1, 0.8, 0.45].map((weight, idx) => {
            const barH = Math.max(2, Math.round((voiceAmplitude * weight + 0.12) * 12));
            return (
              <span
                key={idx}
                style={{ height: `${barH}px` }}
                className="w-[2px] rounded-full bg-cyan-300 transition-all duration-75"
              />
            );
          })}
        </div>
      ) : (
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-zinc-600">
          {spatialAudioEnabled ? "FX:ON" : "FX:OFF"}
        </span>
      )}
    </aside>
  );
}
