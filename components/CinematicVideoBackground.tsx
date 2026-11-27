"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type VideoPlaybackState = "playing" | "paused" | "error";

interface CinematicVideoBackgroundProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  userPausedRef: React.MutableRefObject<boolean>;
  userMutedRef: React.MutableRefObject<boolean>;
  playbackState: VideoPlaybackState;
  activeChamberIndex: number;
  emergenceProgress: number;
  onStateChange: (state: VideoPlaybackState) => void;
  onMutedChange: (muted: boolean) => void;
  onVolumeChange: (volume: number) => void;
  onAutoplaySoundBlocked: (blocked: boolean) => void;
}

/**
 * Single persistent global background <video> canvas (/video/parijaat-bg.mp4).
 * - Remains mounted cleanly across initial Hero and all scrolling sections.
 * - Attempts unmuted autoplay (`muted = false`, `defaultMuted = false`, `volume = 1`) on load.
 * - When browsers block unmuted autoplay (NotAllowedError), immediately falls back to muted playback
 *   so visuals never stall, signals the discreet "Enable Sound" prompt, and unlocks audio cleanly
 *   upon the first genuine user gesture unless the user explicitly muted.
 */
export default function CinematicVideoBackground({
  videoRef,
  userPausedRef,
  userMutedRef,
  playbackState,
  activeChamberIndex,
  emergenceProgress,
  onStateChange,
  onMutedChange,
  onVolumeChange,
  onAutoplaySoundBlocked,
}: CinematicVideoBackgroundProps) {
  const pausedByVisibilityRef = useRef(false);
  const hasAttemptedBootRef = useRef(false);
  const triedGestureUnlockRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.playsInline = true;
    video.loop = true;

    let cancelled = false;

    const attemptPlayWithAudioPreference = async () => {
      if (cancelled || document.hidden || userPausedRef.current) return;

      // Respect explicit manual mute preference if already toggled by user
      if (!hasAttemptedBootRef.current && !userMutedRef.current) {
        video.defaultMuted = false;
        video.muted = false;
        video.volume = 1;
        hasAttemptedBootRef.current = true;
      }

      try {
        await video.play();
        if (cancelled) return;
        onStateChange("playing");
        onMutedChange(video.muted);
        onVolumeChange(video.volume);
        if (!video.muted) {
          onAutoplaySoundBlocked(false);
        }
      } catch (err: unknown) {
        if (cancelled) return;
        const name = err instanceof Error ? err.name : "";
        if (name === "AbortError") return;

        // Autoplay with sound was blocked: gracefully fall back to muted autoplay so video runs immediately
        if (!video.muted) {
          video.defaultMuted = true;
          video.muted = true;
          onMutedChange(true);
          onAutoplaySoundBlocked(true);
          try {
            await video.play();
            if (!cancelled) onStateChange("playing");
          } catch {
            if (!cancelled && video.paused) onStateChange("paused");
          }
        } else if (video.paused) {
          onStateChange("paused");
        }
      }
    };

    const handleLoadedData = () => {
      if (!video.paused && !video.ended) {
        onStateChange("playing");
      } else {
        void attemptPlayWithAudioPreference();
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
        void attemptPlayWithAudioPreference();
      }
    };

    // Single-shot gentle audio upgrade on first genuine user interaction (if browser blocked unmuted autoplay)
    const handleFirstUserGesture = () => {
      if (triedGestureUnlockRef.current || cancelled) return;
      triedGestureUnlockRef.current = true;
      window.removeEventListener("pointerdown", handleFirstUserGesture);
      window.removeEventListener("keydown", handleFirstUserGesture);

      if (userMutedRef.current || userPausedRef.current) return;
      if (video.muted || video.paused) {
        video.muted = false;
        video.defaultMuted = false;
        if (video.volume === 0) video.volume = 1;
        void video
          .play()
          .then(() => {
            if (cancelled) return;
            onStateChange("playing");
            onMutedChange(false);
            onAutoplaySoundBlocked(false);
          })
          .catch(() => {
            // Keep muted visuals playing; user can still click explicit Enable Sound control
            video.muted = true;
            onMutedChange(true);
          });
      }
    };

    if (!video.paused && !video.ended && video.readyState >= 2) {
      queueMicrotask(() => {
        if (!cancelled) onStateChange("playing");
      });
    } else {
      void attemptPlayWithAudioPreference();
    }

    video.addEventListener("loadeddata", handleLoadedData);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pointerdown", handleFirstUserGesture, { passive: true });
    window.addEventListener("keydown", handleFirstUserGesture, { passive: true });

    return () => {
      cancelled = true;
      video.removeEventListener("loadeddata", handleLoadedData);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointerdown", handleFirstUserGesture);
      window.removeEventListener("keydown", handleFirstUserGesture);
    };
  }, [
    videoRef,
    userPausedRef,
    userMutedRef,
    onStateChange,
    onMutedChange,
    onVolumeChange,
    onAutoplaySoundBlocked,
  ]);

  const dynamicVeilOpacity =
    activeChamberIndex === 0
      ? 0.04 + emergenceProgress * 0.44
      : activeChamberIndex === 8
        ? 0.62
        : 0.52;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-black pointer-events-none select-none"
    >
      {/* LAYER 1: Single Uninterrupted Global <video> Instance */}
      <div className="video-stage-frame">
        {playbackState === "error" ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src="/video/parijaat-poster.jpg"
            alt=""
            className="video-stage-media opacity-[0.75] md:opacity-[0.88] brightness-[0.94] contrast-[1.05]"
          />
        ) : (
          <video
            ref={videoRef}
            src="/video/parijaat-bg.mp4"
            poster="/video/parijaat-poster.jpg"
            autoPlay
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback"
            onPlay={() => onStateChange("playing")}
            onPlaying={() => onStateChange("playing")}
            onPause={() => onStateChange("paused")}
            onEnded={() => onStateChange("paused")}
            onVolumeChange={(e) => {
              onMutedChange(e.currentTarget.muted);
              onVolumeChange(e.currentTarget.volume);
            }}
            onError={() => onStateChange("error")}
            className="video-stage-media opacity-[0.78] md:opacity-[0.92] brightness-[0.96] contrast-[1.04]"
          />
        )}
      </div>

      {/* LAYER 2A: Subject-Safe Contrast Scrim (Protects Upper-Center Mobile Face & Desktop Right Silhouette) */}
      <div
        className="
          absolute inset-0
          bg-[linear-gradient(to_bottom,rgba(0,0,0,0.38)_0%,rgba(0,0,0,0.02)_22%,rgba(0,0,0,0.14)_52%,rgba(0,0,0,0.9)_100%)]
          md:bg-[linear-gradient(90deg,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.62)_34%,rgba(0,0,0,0.05)_58%,rgba(0,0,0,0.6)_100%)]
        "
      />

      {/* LAYER 2B: Peripheral Edge Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 78% 72% at 60% 34%, transparent 38%, rgba(0,0,0,0.34) 76%, rgba(0,0,0,0.86) 100%)",
        }}
      />

      {/* LAYER 2C: Scroll-Synchronized & Section-Adaptive Black Veil */}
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
