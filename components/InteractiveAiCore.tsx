"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import type { ChamberId, CoreState } from "@/lib/chambers";

interface InteractiveAiCoreProps {
  coreState: CoreState;
  activeChamber: ChamberId;
  /** Target azimuth (degrees) synced to hovered nav node or active project */
  targetAzimuthDeg: number;
  /** Real-time normalized microphone amplitude (0..1) during voice listening */
  voiceAmplitude: number;
  /** Optional focused project mode inside Projects chamber */
  isProjectFocused: boolean;
  /** Scroll emergence ratio on Hero (0 = hidden / face-safe, 1 = full interface active) */
  emergenceProgress: number;
}

/**
 * Custom Procedural "Eigen-Manifold" Central AI Core.
 * Renders a living mathematical interferometric lattice + azimuth caliper arcs
 * in pure monochrome + whisper ice-cyan on an uninterrupted black stage.
 * Zero stock spheres or chaotic particle clouds.
 */
export default function InteractiveAiCore({
  coreState,
  activeChamber,
  targetAzimuthDeg,
  voiceAmplitude,
  isProjectFocused,
  emergenceProgress,
}: InteractiveAiCoreProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const propsRef = useRef({
    coreState,
    activeChamber,
    targetAzimuthDeg,
    voiceAmplitude,
    isProjectFocused,
    emergenceProgress,
    shouldReduceMotion: Boolean(shouldReduceMotion),
  });

  useEffect(() => {
    propsRef.current = {
      coreState,
      activeChamber,
      targetAzimuthDeg,
      voiceAmplitude,
      isProjectFocused,
      emergenceProgress,
      shouldReduceMotion: Boolean(shouldReduceMotion),
    };
  }, [coreState, activeChamber, targetAzimuthDeg, voiceAmplitude, isProjectFocused, emergenceProgress, shouldReduceMotion]);

  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const simRef = useRef({
    phase: 0,
    rotY: 0.4,
    rotX: 0.32,
    azimuthRad: (-90 * Math.PI) / 180,
    scale: 0.62,
    alpha: 0.9,
    centerXRatio: 0.5,
    centerYRatio: 0.5,
    pulseBoost: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const mobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirtyBox = null;
    };

    // Pre-bake radial aura sprites once instead of allocating GPU gradients at 60fps
    const makeAuraSprite = (innerColor: string, midColor: string) => {
      const off = document.createElement("canvas");
      off.width = 192;
      off.height = 192;
      const octx = off.getContext("2d");
      if (octx) {
        const g = octx.createRadialGradient(96, 96, 4, 96, 96, 96);
        g.addColorStop(0, innerColor);
        g.addColorStop(0.6, midColor);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        octx.fillStyle = g;
        octx.fillRect(0, 0, 192, 192);
      }
      return off;
    };
    const cyanAura = makeAuraSprite("rgba(56, 232, 255, 0.16)", "rgba(56, 232, 255, 0.03)");
    const subtleAura = makeAuraSprite("rgba(255, 255, 255, 0.06)", "rgba(56, 232, 255, 0.02)");

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
        active: true,
      };
    };

    let dirtyBox: { x: number; y: number; w: number; h: number } | null = null;
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;
    let lastDrawTs = 0;

    const scheduleNextFrame = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    const renderFrame = (ts: number = performance.now()) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMobile = w < 768;
      const {
        coreState: state,
        activeChamber: chamber,
        targetAzimuthDeg: azDeg,
        voiceAmplitude: amp,
        isProjectFocused: projFocused,
        emergenceProgress: emergence,
        shouldReduceMotion: reduced,
      } = propsRef.current;
      const sim = simRef.current;

      const isHome = chamber === "home";
      const isWorkOrbit = chamber === "work" && !projFocused;
      const clampedEmergence = isHome ? Math.max(0, Math.min(1, emergence)) : 1;

      if (isHome && clampedEmergence < 0.08) {
        if (dirtyBox) {
          ctx.clearRect(dirtyBox.x, dirtyBox.y, dirtyBox.w, dirtyBox.h);
          dirtyBox = null;
        }
        sim.alpha = 0;
        scheduleNextFrame();
        return;
      }

      // Pace ambient rotation at ~30fps during low-activity states so background video decodes with zero contention
      const highPriorityState =
        state === "listening" ||
        state === "processing" ||
        state === "active" ||
        state === "awakening" ||
        state === "transitioning";
      const minInterval = highPriorityState ? 15 : 32;
      if (lastDrawTs && ts - lastDrawTs < minInterval) {
        scheduleNextFrame();
        return;
      }
      lastDrawTs = ts;

      if (dirtyBox) {
        ctx.clearRect(dirtyBox.x, dirtyBox.y, dirtyBox.w, dirtyBox.h);
      } else {
        ctx.clearRect(0, 0, w, h);
      }

      const targetXRatio = isHome
        ? isMobile
          ? 0.5
          : 0.36
        : isWorkOrbit
          ? 0.5
          : 0.5;
      const targetYRatio = isHome
        ? isMobile
          ? 0.62
          : 0.5
        : isWorkOrbit
          ? 0.5
          : 0.5;

      const targetScale =
        state === "shutdown"
          ? 0.46
          : isHome
            ? (isMobile ? 0.52 : 0.62) + clampedEmergence * 0.36
            : state === "awakening"
              ? 0.96
              : isWorkOrbit
                ? 0.54
                : 0.78;

      const targetAlpha =
        state === "shutdown"
          ? (isHome ? 0.2 * clampedEmergence : 0.2)
          : isHome
            ? clampedEmergence * 0.88
            : isWorkOrbit
              ? 0.55
              : 0.16;

      // Smoothly interpolate spatial transforms
      const lerpFactor = reduced ? 1 : 0.08;
      sim.centerXRatio += (targetXRatio - sim.centerXRatio) * lerpFactor;
      sim.centerYRatio += (targetYRatio - sim.centerYRatio) * lerpFactor;
      sim.scale += (targetScale - sim.scale) * lerpFactor;
      sim.alpha += (targetAlpha - sim.alpha) * lerpFactor;

      if (sim.alpha < 0.01) {
        scheduleNextFrame();
        return;
      }

      const targetAzRad = (azDeg * Math.PI) / 180;
      sim.azimuthRad += (targetAzRad - sim.azimuthRad) * (reduced ? 1 : 0.1);

      const speedMult =
        state === "shutdown"
          ? 0.08
          : state === "processing"
            ? 2.2
            : state === "transitioning"
              ? 1.9
              : state === "listening"
                ? 1.35 + amp * 1.6
                : state === "active"
                  ? 1.15
                  : 0.55;

      if (!reduced) {
        sim.phase += 0.011 * speedMult;
        sim.rotY += 0.0036 * speedMult + (pointerRef.current.active ? pointerRef.current.x * 0.0022 : 0);
        const goalX = 0.28 + (pointerRef.current.active ? pointerRef.current.y * 0.24 : 0);
        sim.rotX += (goalX - sim.rotX) * 0.04;
      }

      const cx = w * sim.centerXRatio;
      const cy = h * sim.centerYRatio;
      const baseRadius = Math.min(w, h) * (isMobile ? 0.28 : 0.22) * sim.scale;
      const maxExtent = Math.ceil(baseRadius * 1.65) + 12;
      dirtyBox = {
        x: Math.max(0, Math.floor(cx - maxExtent)),
        y: Math.max(0, Math.floor(cy - maxExtent)),
        w: maxExtent * 2,
        h: maxExtent * 2,
      };

      ctx.save();
      ctx.globalAlpha = sim.alpha;

      // Blit cached atmospheric aura sprite (zero per-frame gradient allocation)
      if (state !== "shutdown") {
        const auraRadius = baseRadius * 1.45;
        const sprite =
          state === "listening" || state === "active" || state === "processing"
            ? cyanAura
            : subtleAura;
        ctx.drawImage(
          sprite,
          cx - auraRadius,
          cy - auraRadius,
          auraRadius * 2,
          auraRadius * 2
        );
      }

      // 1. OUTER HAIRLINE ARCHITECTURAL CALIBRATION RINGS
      ctx.strokeStyle =
        state === "shutdown"
          ? "rgba(255, 255, 255, 0.22)"
          : state === "listening"
            ? "rgba(56, 232, 255, 0.36)"
            : "rgba(255, 255, 255, 0.13)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.18, 0, Math.PI * 2);
      ctx.stroke();

      if (state !== "shutdown") {
        // Rotating caliper arc 1
        ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          baseRadius * 1.05,
          sim.phase * 0.45,
          sim.phase * 0.45 + Math.PI * 0.55
        );
        ctx.stroke();

        // Rotating cyan caliper arc 2
        ctx.strokeStyle =
          state === "listening" || state === "active" || state === "processing"
            ? "rgba(56, 232, 255, 0.68)"
            : "rgba(56, 232, 255, 0.28)";
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          baseRadius * 1.05,
          sim.azimuthRad - 0.34,
          sim.azimuthRad + 0.34
        );
        ctx.stroke();

        // Precision degree ticks around outer perimeter
        const tickCount = 36;
        for (let i = 0; i < tickCount; i++) {
          const a = (i / tickCount) * Math.PI * 2;
          const major = i % 3 === 0;
          const r1 = baseRadius * (major ? 1.14 : 1.16);
          const r2 = baseRadius * 1.18;
          ctx.strokeStyle = major
            ? "rgba(255, 255, 255, 0.25)"
            : "rgba(255, 255, 255, 0.08)";
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
          ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
          ctx.stroke();
        }

        // Azimuth Directional Vector Needle
        if (isHome || isWorkOrbit) {
          const ax = cx + Math.cos(sim.azimuthRad) * baseRadius * 1.05;
          const ay = cy + Math.sin(sim.azimuthRad) * baseRadius * 1.05;
          const bx = cx + Math.cos(sim.azimuthRad) * baseRadius * 1.24;
          const by = cy + Math.sin(sim.azimuthRad) * baseRadius * 1.24;
          ctx.strokeStyle = "rgba(56, 232, 255, 0.72)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();

          ctx.fillStyle = "#38e8ff";
          ctx.beginPath();
          ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // 2. PROCEDURAL 3D INTERFEROMETRIC EIGEN-MANIFOLD
        // Three coupled parametric ribbons instead of a generic vertex sphere
        const cosY = Math.cos(sim.rotY);
        const sinY = Math.sin(sim.rotY);
        const cosX = Math.cos(sim.rotX);
        const sinX = Math.sin(sim.rotX);

        const layers = [
          {
            freqA: 3,
            freqB: 2,
            radiusScale: 0.78,
            phaseOffset: 0,
            color: "rgba(255, 255, 255, 0.42)",
            width: 1.0,
          },
          {
            freqA: 2,
            freqB: 5,
            radiusScale: 0.62,
            phaseOffset: Math.PI / 3,
            color:
              state === "listening" || state === "active"
                ? "rgba(56, 232, 255, 0.72)"
                : "rgba(56, 232, 255, 0.34)",
            width: 0.95,
          },
          {
            freqA: 5,
            freqB: 3,
            radiusScale: 0.46,
            phaseOffset: Math.PI / 1.5,
            color: "rgba(255, 255, 255, 0.24)",
            width: 0.85,
          },
        ];

        const steps = isMobile ? 56 : 110;
        const voiceExcursion = state === "listening" ? amp * 0.22 : 0;

        layers.forEach((layer, lIdx) => {
          ctx.strokeStyle = layer.color;
          ctx.lineWidth = layer.width;
          ctx.beginPath();

          for (let i = 0; i <= steps; i++) {
            const t = (i / steps) * Math.PI * 2;
            const mod =
              1 +
              (0.24 + voiceExcursion) *
                Math.sin(layer.freqA * t + sim.phase * (lIdx % 2 === 0 ? 1 : -1) + layer.phaseOffset);

            const r = baseRadius * layer.radiusScale * mod;
            const x0 = Math.cos(t) * r;
            const y0 = Math.sin(t) * Math.cos(t * 0.5 + sim.phase * 0.3) * r;
            const z0 =
              Math.sin(layer.freqB * t + sim.phase * 0.7) * (baseRadius * 0.34);

            // 3D Rotation Y then X
            const x1 = x0 * cosY - z0 * sinY;
            const z1 = x0 * sinY + z0 * cosY;
            const y1 = y0 * cosX - z1 * sinX;
            const z2 = y0 * sinX + z1 * cosX;

            const fov = 560;
            const perspective = fov / Math.max(120, fov + z2);
            const px = cx + x1 * perspective;
            const py = cy + y1 * perspective;

            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        });

        // 3. INNER CORE SINGULARITY RETICLE
        const corePulse =
          state === "listening"
            ? 5 + amp * 10
            : state === "processing"
              ? 6 + Math.abs(Math.sin(sim.phase * 4)) * 3
              : 4;

        ctx.strokeStyle =
          state === "listening" || state === "processing" || state === "active"
            ? "rgba(56, 232, 255, 0.85)"
            : "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, corePulse * 2.2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
        ctx.fill();

        // Real-time radial acoustic aperture waves when Listening
        if (state === "listening") {
          const ringR = baseRadius * (0.9 + amp * 0.25);
          const ringSteps = isMobile ? 42 : 72;
          ctx.strokeStyle = `rgba(56, 232, 255, ${0.22 + amp * 0.5})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let i = 0; i <= ringSteps; i++) {
            const a = (i / ringSteps) * Math.PI * 2;
            const wave =
              Math.sin(a * 8 + sim.phase * 6) * (3 + amp * 18);
            const rr = ringR + wave;
            const px = cx + Math.cos(a) * rr;
            const py = cy + Math.sin(a) * rr;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }

      ctx.restore();
      scheduleNextFrame();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!document.hidden) {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none select-none"
    />
  );
}
