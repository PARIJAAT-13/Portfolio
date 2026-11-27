"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { VideoPlaybackState } from "./CinematicVideoBackground";

interface BackgroundVideoToggleProps {
  playbackState: VideoPlaybackState;
  isMuted: boolean;
  onTogglePlayPause: () => void;
  onToggleMute: () => void;
}

export default function BackgroundVideoToggle({
  playbackState,
  isMuted,
  onTogglePlayPause,
  onToggleMute,
}: BackgroundVideoToggleProps) {
  if (playbackState === "error") return null;

  const isPlaying = playbackState === "playing";
  const playLabel = isPlaying ? "Pause background video" : "Play background video";
  const muteLabel = isMuted
    ? "Unmute background video audio"
    : "Mute background video audio";

  return (
    <div
      role="group"
      aria-label="Background video controls"
      className="
        fixed bottom-5 right-5 sm:bottom-6 sm:right-7 z-40
        inline-flex items-center gap-1 p-1 rounded-full
        bg-black/80 backdrop-blur-md
        border border-white/[0.15]
        shadow-[0_10px_32px_rgba(0,0,0,0.85)]
      "
    >
      {/* Independent Play / Pause Control */}
      <button
        type="button"
        onClick={onTogglePlayPause}
        aria-label={playLabel}
        aria-pressed={isPlaying}
        title={playLabel}
        className="
          group w-9 h-9 rounded-full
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

      {/* Independent Sound Mute / Unmute Control */}
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muteLabel}
        aria-pressed={!isMuted}
        title={muteLabel}
        className={`
          group w-9 h-9 rounded-full
          border flex items-center justify-center
          transition-all duration-200
          focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
          ${isMuted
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
    </div>
  );
}
