"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, SlidersHorizontal, Volume2, VolumeX, X } from "lucide-react";
import { spatialAudio, type SpatialAudioSnapshot } from "@/lib/spatial-audio";

interface AudioControlPopoverProps {
  compact?: boolean;
  placement?: "top-right" | "up-left" | "inline";
}

/**
 * Spatial Audio Activation & Independent Mixer Control Cluster.
 * Exposes Enable/Mute, Interaction Volume Slider, SFX Toggle,
 * optional Ambient Field Toggle + independent Ambient Volume Slider,
 * and a Stereo Panning Test—strictly reflecting actual AudioContext state.
 */
export default function AudioControlCluster({
  compact = false,
  placement = "top-right",
}: AudioControlPopoverProps) {
  const [snap, setSnap] = useState<SpatialAudioSnapshot>(() =>
    spatialAudio.getSnapshot()
  );
  const [panelOpen, setPanelOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return spatialAudio.subscribe(setSnap);
  }, []);

  useEffect(() => {
    if (!panelOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanelOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [panelOpen]);

  const isAudible = snap.enabled && !snap.muted;

  const handlePrimaryClick = async () => {
    if (!snap.enabled) {
      await spatialAudio.enable();
    } else {
      spatialAudio.toggleMute();
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center gap-1 pointer-events-auto">
      {/* Main Activation / Mute Pill */}
      <button
        type="button"
        onClick={() => void handlePrimaryClick()}
        aria-label={
          !snap.enabled
            ? "Enable spatial interface audio"
            : snap.muted
              ? "Unmute spatial interface audio"
              : "Mute spatial interface audio"
        }
        aria-pressed={isAudible}
        title="Web Audio Spatial Sound Effects (Independent from video audio)"
        className={`min-h-[40px] min-w-[40px] sm:min-h-[36px] sm:min-w-0 px-2.5 sm:px-3 rounded-full border inline-flex items-center justify-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
          isAudible
            ? "bg-cyan-400/15 border-cyan-400/45 text-cyan-200"
            : "bg-black/80 backdrop-blur-md border-white/[0.14] text-zinc-300 hover:text-white hover:border-white/30"
        }`}
      >
        {isAudible ? (
          <AudioLines size={14} className="text-cyan-300" />
        ) : (
          <VolumeX size={14} />
        )}
        {!compact && (
          <span className="hidden sm:inline">
            {!snap.enabled
              ? "Enable Audio"
              : snap.muted
                ? "Audio Muted"
                : "Spatial On"}
          </span>
        )}
      </button>

      {/* Mixer / Preferences Drawer Trigger */}
      <button
        type="button"
        onClick={() => {
          const next = !panelOpen;
          setPanelOpen(next);
          if (isAudible) spatialAudio.playMenuToggle(next);
        }}
        aria-label="Open spatial audio controls"
        aria-expanded={panelOpen}
        title="Spatial audio controls (volume, ambient, L/C/R stereo check)"
        className={`w-10 h-10 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
          panelOpen
            ? "bg-white text-black border-white"
            : "bg-black/80 backdrop-blur-md border-white/[0.14] text-zinc-400 hover:text-white hover:border-white/30"
        }`}
      >
        <SlidersHorizontal size={13} />
      </button>

      {panelOpen && (
        <div
          role="dialog"
          aria-label="Spatial audio mixer"
          className={`z-[90] bg-black/95 backdrop-blur-xl border border-white/[0.16] p-4 shadow-2xl space-y-3.5 ${
            placement === "up-left"
              ? "fixed bottom-16 inset-x-4 sm:inset-x-auto sm:absolute sm:bottom-11 sm:left-0 sm:w-[290px]"
              : placement === "inline"
                ? "fixed bottom-16 inset-x-4 sm:inset-x-auto sm:absolute sm:bottom-11 sm:right-0 sm:w-[290px]"
                : "fixed top-16 inset-x-4 sm:inset-x-auto sm:top-[64px] sm:right-7 sm:w-[290px]"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-cyan-300">
              Spatial Audio · {isAudible ? "Active" : snap.enabled ? "Muted" : "Standby"}
            </span>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              aria-label="Close spatial audio controls"
              className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          {!spatialAudio.isSupported() ? (
            <p className="text-[11px] text-amber-300 leading-relaxed">
              Web Audio API is unavailable in this browser.
            </p>
          ) : (
            <>
              {/* Master Activation / Mute Toggle */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-300">Sound Engine</span>
                <button
                  type="button"
                  onClick={() => void handlePrimaryClick()}
                  className={`px-3 py-1 rounded-full font-mono-tech text-[10px] uppercase transition-colors ${
                    isAudible
                      ? "bg-cyan-400/20 border border-cyan-400/50 text-cyan-200"
                      : "bg-white text-black font-semibold"
                  }`}
                >
                  {!snap.enabled ? "Activate" : snap.muted ? "Unmute" : "Mute"}
                </button>
              </div>

              {/* Interaction Sound Volume Control */}
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between font-mono-tech text-[10px] text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Volume2 size={11} /> Interaction Volume
                  </span>
                  <span>{Math.round(snap.volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(snap.volume * 100)}
                  onChange={(e) => spatialAudio.setVolume(Number(e.target.value) / 100)}
                  aria-label="Interaction audio volume"
                  className="w-full accent-cyan-300 h-1 bg-zinc-800 rounded-lg cursor-pointer"
                />
              </label>

              {/* Interaction Cues Toggle */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300">Interaction Cues (SFX)</span>
                <button
                  type="button"
                  onClick={() => spatialAudio.setSfxEnabled(!snap.sfxEnabled)}
                  className={`px-2.5 py-0.5 rounded font-mono-tech text-[10px] border transition-colors ${
                    snap.sfxEnabled
                      ? "border-cyan-400/50 text-cyan-300 bg-cyan-400/10"
                      : "border-white/[0.12] text-zinc-500"
                  }`}
                >
                  {snap.sfxEnabled ? "ON" : "OFF"}
                </button>
              </div>

              {/* Independent Optional Ambient Layer + Own Volume Slider */}
              <div className="pt-2 border-t border-white/[0.08] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300">Ambient Field (Optional)</span>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!snap.enabled) {
                        await spatialAudio.enable();
                      }
                      spatialAudio.setAmbientEnabled(!snap.ambientEnabled);
                    }}
                    className={`px-2.5 py-0.5 rounded font-mono-tech text-[10px] border transition-colors ${
                      snap.ambientEnabled
                        ? "border-cyan-400/50 text-cyan-300 bg-cyan-400/10"
                        : "border-white/[0.12] text-zinc-500"
                    }`}
                  >
                    {snap.ambientEnabled ? "ON" : "OFF"}
                  </button>
                </div>

                {snap.ambientEnabled && (
                  <label className="block space-y-1">
                    <div className="flex items-center justify-between font-mono-tech text-[9px] text-zinc-500">
                      <span>Ambient Level</span>
                      <span>{Math.round(snap.ambientVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(snap.ambientVolume * 100)}
                      onChange={(e) =>
                        spatialAudio.setAmbientVolume(Number(e.target.value) / 100)
                      }
                      aria-label="Ambient audio volume"
                      className="w-full accent-cyan-300 h-1 bg-zinc-800 rounded-lg cursor-pointer"
                    />
                  </label>
                )}
              </div>

              {/* Stereo Pan Audition */}
              <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[9px] text-zinc-500">
                  Stereo Positioning Check
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    if (!snap.enabled || snap.muted) {
                      await spatialAudio.enable();
                    }
                    spatialAudio.playSpatialTest();
                  }}
                  className="px-2.5 py-1 rounded border border-white/[0.16] hover:border-cyan-400/60 font-mono-tech text-[10px] text-zinc-200 hover:text-cyan-300 transition-colors"
                >
                  Test L · C · R
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
