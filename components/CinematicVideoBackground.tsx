"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type VideoPlaybackState = "playing" | "paused" | "error";

interface CinematicVideoBackgroundProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  userPausedRef: React.MutableRefObject<boolean>;
  playbackState: VideoPlaybackState;
  isMuted: boolean;
  activeChamberIndex: number;
  emergenceProgress: number; // 0 (pure clean Hero) .. 1 (full active interface)
  onStateChange: (state: VideoPlaybackState) => void;
  onMutedChange: (muted: boolean) => void;
}

/**
 * Persistent global background video canvas sourced from Videos/1127.mp4 (/video/parijaat-bg.mp4).
 * Stays continuously playing behind the entire website across initial Hero, scroll emergence,
 * and every deeper interactive module—keeping subject framing crisp without over-darkening.
 */
export default function CinematicVideoBackground({
  videoRef,
  userPausedRef,
  playbackState,
  isMuted,
  activeChamberIndex,
  emergenceProgress,
  onStateChange,
  onMutedChange,
}: CinematicVideoBackgroundProps) {
  const pausedByVisibilityRef = useRef(false);
  const hasInitializedRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    if (!hasInitializedRef.current) {
      video.muted = true;
      hasInitializedRef.current = true;
    }

    let cancelled = false;

    const attemptPlay = () => {
      if (cancelled || document.hidden || userPausedRef.current) return;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (!cancelled) onStateChange("playing");
          })
          .catch((err: unknown) => {
            const name = err instanceof Error ? err.name : "";
            if (!cancelled && name !== "AbortError" && video.paused) {
              onStateChange("paused");
            }
          });
      }
    };

    const handleLoadedData = () => {
      if (!video.paused && !video.ended) {
        onStateChange("playing");
      } else {
        attemptPlay();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (!video.paused) {
          pausedByVisibilityRef.current = true;
          video.pause();
        }
      } else if (pausedByVisibilityRef.current && !userPausedRef.current) {
        pausedByVisibilityRef.current = false;
        attemptPlay();
      }
    };

    if (!video.paused && !video.ended && video.readyState >= 2) {
      queueMicrotask(() => {
        if (!cancelled) onStateChange("playing");
      });
    } else {
      attemptPlay();
    }

    video.addEventListener("loadeddata", handleLoadedData);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      video.removeEventListener("loadeddata", handleLoadedData);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [videoRef, userPausedRef, onStateChange]);

  // Smoothly blends veil brightness directly with scroll emergence:
  // Initial Hero (scroll=0): 0.04 crystal clear; scrolling down wakes 0.04 -> 0.46;
  // Exploration modules: 0.50 (readable yet keeps living portrait clearly present); Contact: 0.60
  const dynamicVeilOpacity =
    activeChamberIndex === 0
      ? 0.04 + emergenceProgress * 0.42
      : activeChamberIndex === 8
        ? 0.6
        : 0.5;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-black pointer-events-none select-none"
    >
      {/* LAYER 1: Single Continuous <video> Instance + Fallback Poster on Error */}
      <div className="video-stage-frame">
        {playbackState === "error" ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src="/video/parijaat-poster.jpg"
            alt=""
            className="video-stage-media opacity-[0.72] md:opacity-[0.88] brightness-[0.94] contrast-[1.05]"
          />
        ) : (
          <video
            ref={videoRef}
            src="/video/parijaat-bg.mp4"
            poster="/video/parijaat-poster.jpg"
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback"
            onPlay={() => onStateChange("playing")}
            onPlaying={() => onStateChange("playing")}
            onPause={() => onStateChange("paused")}
            onEnded={() => onStateChange("paused")}
            onVolumeChange={(e) => onMutedChange(e.currentTarget.muted)}
            onError={() => onStateChange("error")}
            className="video-stage-media opacity-[0.78] md:opacity-[0.92] brightness-[0.96] contrast-[1.04]"
          />
        )}
      </div>

      {/* LAYER 2A: Subject-Safe Directional Black Contrast Gradient (Clear over Face, Dark over Copy) */}
      <div
        className="
          absolute inset-0
          bg-[linear-gradient(to_bottom,rgba(0,0,0,0.42)_0%,rgba(0,0,0,0.02)_26%,rgba(0,0,0,0.12)_52%,rgba(0,0,0,0.88)_100%)]
          md:bg-[linear-gradient(90deg,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.68)_34%,rgba(0,0,0,0.06)_58%,rgba(0,0,0,0.62)_100%)]
        "
      />

      {/* LAYER 2B: Subtle Peripheral Edge Vignette keeping face highlight unobstructed */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 78% 72% at 62% 36%, transparent 38%, rgba(0,0,0,0.35) 75%, rgba(0,0,0,0.85) 100%)",
        }}
      />

      {/* LAYER 2C: Scroll-Synchronized & Chamber-Adaptive Scrim */}
      <motion.div
        animate={{ opacity: dynamicVeilOpacity }}
        transition={
          shouldReduceMotion
            ? { duration: 0.01 }
            : { duration: 0.25, ease: "linear" }
        }
        className="absolute inset-0 bg-black"
      />
    </div>
  );
}
