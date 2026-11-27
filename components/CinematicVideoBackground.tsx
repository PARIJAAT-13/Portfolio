"use client";

import { useEffect, useRef } from "react";

export type VideoPlaybackState = "playing" | "paused" | "error";

declare global {
  interface Window {
    __bgAudioBlocked?: boolean;
    __bgVideoPlaying?: boolean;
  }
}

interface CinematicVideoBackgroundProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  userPausedRef: React.MutableRefObject<boolean>;
  userMutedRef: React.MutableRefObject<boolean>;
  playbackState: VideoPlaybackState;
  activeChamberIndex: number;
  emergenceStep: number;
  onStateChange: (state: VideoPlaybackState) => void;
  onMutedChange: (muted: boolean) => void;
  onVolumeChange: (volume: number) => void;
  onAutoplaySoundBlocked: (blocked: boolean) => void;
}

/**
 * Single persistent global background <video> canvas:
 * - Responsive optimized H.264 fast-start streams (desktop 720p vs mobile 540p, original kept intact).
 * - Boots synchronously via inline pre-hydration script in layout.tsx so playback starts at first bytes.
 * - Avoids CSS filters / mask-image on the video element so hardware video decode stays off main-thread shaders.
 */
export default function CinematicVideoBackground({
  videoRef,
  userPausedRef,
  userMutedRef,
  playbackState,
  activeChamberIndex,
  emergenceStep,
  onStateChange,
  onMutedChange,
  onVolumeChange,
  onAutoplaySoundBlocked,
}: CinematicVideoBackgroundProps) {
  const pausedByVisibilityRef = useRef(false);
  const bootCheckedRef = useRef(false);
  const triedGestureUnlockRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.playsInline = true;
    video.loop = true;

    let cancelled = false;

    const syncUiFromElement = () => {
      if (cancelled) return;
      onMutedChange(video.muted);
      onVolumeChange(video.volume);
      if (window.__bgAudioBlocked || video.muted) {
        onAutoplaySoundBlocked(true);
      } else {
        onAutoplaySoundBlocked(false);
      }
      if (!video.paused && !video.ended) {
        onStateChange("playing");
      }
    };

    const ensurePlayingWithoutReset = async () => {
      if (cancelled || document.hidden || userPausedRef.current) return;

      // If pre-hydration script already started playback cleanly, sync UI and avoid restarting or interrupting it
      if (!video.paused && !video.ended) {
        syncUiFromElement();
        return;
      }

      if (!bootCheckedRef.current && !userMutedRef.current && !window.__bgAudioBlocked) {
        bootCheckedRef.current = true;
        video.defaultMuted = false;
        video.muted = false;
        video.volume = 1;
      }

      try {
        await video.play();
        if (cancelled) return;
        onStateChange("playing");
        onMutedChange(video.muted);
        onVolumeChange(video.volume);
        onAutoplaySoundBlocked(video.muted);
      } catch (err: unknown) {
        if (cancelled) return;
        const name = err instanceof Error ? err.name : "";
        if (name === "AbortError") return;

        // Sound autoplay blocked: immediately launch muted playback so visuals never stall
        if (!video.muted) {
          video.defaultMuted = true;
          video.muted = true;
          window.__bgAudioBlocked = true;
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
        syncUiFromElement();
      } else {
        void ensurePlayingWithoutReset();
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
        void ensurePlayingWithoutReset();
      }
    };

    // Single-shot audio activation on first user interaction when sound autoplay was blocked
    const handleFirstUserGesture = (e: Event) => {
      if (triedGestureUnlockRef.current || cancelled) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-video-control="true"]')) {
        // Explicit video control click handles its own toggle; remove listener so we don't double-toggle
        triedGestureUnlockRef.current = true;
        window.removeEventListener("pointerdown", handleFirstUserGesture);
        window.removeEventListener("keydown", handleFirstUserGesture);
        return;
      }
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
            window.__bgAudioBlocked = false;
            onStateChange("playing");
            onMutedChange(false);
            onAutoplaySoundBlocked(false);
          })
          .catch(() => {
            video.muted = true;
            onMutedChange(true);
          });
      }
    };

    // Sync initial state without restarting or blocking first frame
    queueMicrotask(() => {
      syncUiFromElement();
      if (video.paused && !userPausedRef.current) {
        void ensurePlayingWithoutReset();
      }
    });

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
      ? 0.04 + emergenceStep * 0.44
      : activeChamberIndex === 8
        ? 0.62
        : 0.52;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-black pointer-events-none select-none"
    >
      {/* LAYER 1: Persistent Global <video> — Zero CSS filters or masks on element for 60fps decode */}
      <div className="video-stage-frame">
        {playbackState === "error" ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src="/video/parijaat-poster.jpg"
            alt=""
            className="video-stage-media opacity-[0.82] md:opacity-[0.9]"
          />
        ) : (
          <video
            id="bg-hero-video"
            ref={videoRef}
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
            className="video-stage-media opacity-[0.82] md:opacity-[0.94]"
          >
            <source
              src="/video/parijaat-bg-desktop.mp4"
              type="video/mp4"
              media="(min-width: 768px)"
            />
            <source src="/video/parijaat-bg-mobile.mp4" type="video/mp4" />
          </video>
        )}

        {/* GPU Overlay Vignette (replaces expensive -webkit-mask-image on video container) */}
        <div className="video-stage-vignette" />
      </div>

      {/* LAYER 2A: Subject-Safe Contrast Scrim */}
      <div
        className="
          absolute inset-0
          bg-[linear-gradient(to_bottom,rgba(0,0,0,0.34)_0%,rgba(0,0,0,0.02)_22%,rgba(0,0,0,0.14)_52%,rgba(0,0,0,0.88)_100%)]
          md:bg-[linear-gradient(90deg,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.62)_34%,rgba(0,0,0,0.04)_58%,rgba(0,0,0,0.58)_100%)]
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

      {/* LAYER 2C: Pure CSS-composited Black Veil (no JS Framer tween overhead on scroll) */}
      <div
        style={{ opacity: dynamicVeilOpacity }}
        className="absolute inset-0 bg-black transition-opacity duration-300 ease-out"
      />
    </div>
  );
}
