"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface Vertex3D {
  x: number;
  y: number;
  z: number;
}

export default function InteractiveNeuralField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const scrollRef = useRef(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Construct a 3D geodesic/fibonacci sphere lattice (echoing the glowing sphere in me.png)
    const count = 58;
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    const vertices: Vertex3D[] = Array.from({ length: count }, (_, i) => {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      return {
        x: Math.cos(theta) * Math.sin(phi),
        y: Math.sin(theta) * Math.sin(phi),
        z: Math.cos(phi),
      };
    });

    // Precompute geodesic neighbor pairs
    const edges: [number, number][] = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const d = Math.hypot(
          vertices[i].x - vertices[j].x,
          vertices[i].y - vertices[j].y,
          vertices[i].z - vertices[j].z
        );
        if (d < 0.78) edges.push([i, j]);
      }
    }

    // Ambient depth stars
    const stars = Array.from({ length: 42 }, (_, idx) => ({
      x: ((idx * 173) % 100) / 100,
      y: ((idx * 311) % 100) / 100,
      z: 0.3 + ((idx * 29) % 70) / 100,
      amber: idx % 5 === 0,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMouseMove = (e: MouseEvent) => {
      pointerRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
        active: true,
      };
    };

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRef.current = window.scrollY / max;
    };

    resize();
    onScroll();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    let rotY = 0;
    let rotX = 0.28;
    let rafId = 0;

    const render = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (!shouldReduceMotion) {
        rotY += 0.0022 + (pointerRef.current.active ? pointerRef.current.x * 0.003 : 0);
        const targetX = 0.28 + scrollRef.current * 0.7 + (pointerRef.current.active ? pointerRef.current.y * 0.25 : 0);
        rotX += (targetX - rotX) * 0.04;
      }

      // Draw sparse background depth dust
      stars.forEach((s) => {
        const sx = s.x * w + pointerRef.current.x * -14 * s.z;
        const sy = ((s.y - scrollRef.current * 0.25 * s.z + 1) % 1) * h;
        ctx.beginPath();
        ctx.arc(sx, sy, s.z * 1.35, 0, Math.PI * 2);
        ctx.fillStyle = s.amber
          ? `rgba(255, 255, 255, ${0.18 * s.z})`
          : `rgba(56, 232, 255, ${0.18 * s.z})`;
        ctx.fill();
      });

      // Project 3D wireframe globe behind top-right / center-right spatial zone
      const centerX = w < 768 ? w * 0.5 : w * 0.72;
      const centerY = w < 768 ? h * 0.34 : h * 0.44;
      const radius = Math.min(w, h) * (w < 768 ? 0.34 : 0.31);
      const fov = 3.2;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projected = vertices.map((v) => {
        // Rotate Y
        const x1 = v.x * cosY - v.z * sinY;
        const z1 = v.z * cosY + v.x * sinY;
        // Rotate X
        const y2 = v.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + v.y * sinX;
        const perspective = fov / (fov + z2 + 1.4);
        return {
          x: centerX + x1 * radius * perspective,
          y: centerY + y2 * radius * perspective,
          z: z2,
          scale: perspective,
        };
      });

      // Draw edges sorted subtly by depth (restrained monochrome + cyan wireframe on pure black)
      edges.forEach(([a, b], idx) => {
        const pa = projected[a];
        const pb = projected[b];
        const depth = (pa.z + pb.z) * 0.5;
        const alpha = Math.max(0.03, Math.min(0.2, (1 - depth) * 0.1));
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle =
          idx % 6 === 0
            ? `rgba(56, 232, 255, ${alpha * 0.95})`
            : `rgba(255, 255, 255, ${alpha * 0.75})`;
        ctx.lineWidth = depth < 0 ? 0.9 : 0.55;
        ctx.stroke();
      });

      // Draw vertices
      projected.forEach((p, idx) => {
        const alpha = Math.max(0.06, Math.min(0.65, (1 - p.z) * 0.3));
        ctx.beginPath();
        ctx.arc(p.x, p.y, (idx % 6 === 0 ? 1.8 : 1.15) * p.scale, 0, Math.PI * 2);
        ctx.fillStyle =
          idx % 6 === 0
            ? `rgba(56, 232, 255, ${alpha})`
            : `rgba(255, 255, 255, ${alpha * 0.85})`;
        ctx.fill();
      });

      if (!shouldReduceMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, [shouldReduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[2] pointer-events-none opacity-25"
    />
  );
}
