"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Sliders, Volume2, VolumeX } from "lucide-react";
import type { VideoPlaybackState } from "./CinematicVideoBackground";

interface BackgroundVideoToggleProps {
  playbackState: VideoPlaybackState;
  isMuted: boolean;
  volume: number;
  soundBlocked: boolean;
  onEnableSound: () => void;
  onTogglePlayPause: () => void;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
}

/**
 * Discreet Background Video Playback, Sound Activation & Volume Controls.
 * Strictly independent from Web Audio spatial UI sound effects.
 * Positioned at bottom-right cleanly clear of subject faces across desktop & mobile.
 */
export default function BackgroundVideoToggle({
  playbackState,
  isMuted,
  volume,
  soundBlocked,
  onEnableSound,
  onTogglePlayPause,
  onToggleMute,
  onVolumeChange,
}: BackgroundVideoToggleProps) {
  const [volumeOpen, setVolumeOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!volumeOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVolumeOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setVolumeOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [volumeOpen]);

  if (playbackState === "error") return null;

  const isPlaying = playbackState === "playing";
  const playLabel = isPlaying ? "Pause background video" : "Play background video";
  const muteLabel = isMuted
    ? "Unmute background video audio"
    : "Mute background video audio";

  return (
    <div
      ref={containerRef}
      data-video-control="true"
      className="fixed bottom-4 right-3 sm:bottom-6 sm:right-7 z-40 flex flex-col items-end gap-2 pointer-events-auto"
    >
      {/* Discreet Volume Drawer when toggled */}
      {volumeOpen && (
        <div
          role="dialog"
          aria-label="Video volume adjustment"
          className="max-w-[calc(100vw-24px)] px-3.5 py-3 rounded-xl bg-black/92 backdrop-blur-xl border border-white/[0.16] shadow-2xl flex items-center gap-2.5"
        >
          <span className="font-mono-tech text-[9px] uppercase tracking-wider text-zinc-400">
            Video Vol
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={isMuted ? 0 : Math.round(volume * 100)}
            onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
            aria-label="Background video volume"
            className="w-24 accent-cyan-300 h-2 bg-zinc-800 rounded-lg cursor-pointer"
          />
          <span className="font-mono-tech text-[9px] text-zinc-300 w-7 text-right">
            {isMuted ? "0%" : `${Math.round(volume * 100)}%`}
          </span>
        </div>
      )}

      {/* Discreet Cinematic Sound Prompt (Only displayed if browser blocked unmuted autoplay) */}
      {soundBlocked && isMuted && (
        <button
          type="button"
          onClick={onEnableSound}
          aria-label="Enable sound for background video"
          className="min-h-[42px] px-3.5 py-2 rounded-full bg-black/90 backdrop-blur-md border border-cyan-400/50 text-cyan-200 hover:bg-cyan-400/15 hover:text-white font-mono-tech text-[10px] uppercase tracking-[0.16em] inline-flex items-center gap-2 shadow-[0_8px_24px_rgba(0,0,0,0.8)] transition-all"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
          <Volume2 size={12} className="text-cyan-300" />
          <span>Enable Sound</span>
        </button>
      )}

      <div
        role="group"
        aria-label="Background video controls"
        className="
          inline-flex items-center gap-0.5 p-1 rounded-full
          bg-black/82 backdrop-blur-md
          border border-white/[0.15]
          shadow-[0_10px_32px_rgba(0,0,0,0.85)]
        "
      >
        {/* Play / Pause Control */}
        <button
          type="button"
          onClick={onTogglePlayPause}
          aria-label={playLabel}
          aria-pressed={isPlaying}
          title={playLabel}
          className="
            group w-9 h-[42px] sm:w-9 sm:h-9 rounded-full
            text-zinc-200 hover:text-white
            hover:bg-white/[0.08]
            border border-transparent hover:border-white/[0.14]
            flex items-center justify-center
            transition-all duration-200
            focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
          "
        >
          {isPlaying ? (
            <Pause size={14} className="transition-transform group-hover:scale-110" />
          ) : (
            <Play size={14} className="ml-0.5 transition-transform group-hover:scale-110" />
          )}
        </button>

        <span aria-hidden="true" className="w-px h-4 bg-white/[0.12]" />

        {/* Mute / Unmute Control */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muteLabel}
          aria-pressed={!isMuted}
          title={muteLabel}
          className={`
            group w-9 h-[42px] sm:w-9 sm:h-9 rounded-full
            border flex items-center justify-center
            transition-all duration-200
            focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
            ${
              isMuted
                ? "bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.08] hover:border-white/[0.14]"
                : "bg-cyan-400/15 border-cyan-400/40 text-cyan-300 shadow-[0_0_16px_rgba(56,232,255,0.2)] hover:bg-cyan-400/25"
            }
          `}
        >
          {isMuted ? (
            <VolumeX size={14} className="transition-transform group-hover:scale-110" />
          ) : (
            <Volume2 size={14} className="transition-transform group-hover:scale-110" />
          )}
        </button>

        <span aria-hidden="true" className="w-px h-4 bg-white/[0.12]" />

        {/* Discreet Video Volume Popover Trigger */}
        <button
          type="button"
          onClick={() => setVolumeOpen((p) => !p)}
          aria-label="Adjust background video volume"
          aria-expanded={volumeOpen}
          title="Video volume"
          className="flex w-9 h-[42px] sm:w-8 sm:h-9 rounded-full text-zinc-400 hover:text-white items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <Sliders size={12} />
        </button>
      </div>
    </div>
  );
}
