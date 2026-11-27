"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const tick = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.2;
      ringY += dy * 0.2;

      if (ringRef.current) {
        const half = ringRef.current.classList.contains("cursor-hover") ? 24 : 16;
        ringRef.current.style.transform = `translate3d(${ringX - half}px, ${ringY - half}px, 0)`;
      }

      // Stop RAF spin completely once ring catches up to mouse cursor
      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = requestAnimationFrame(tick);
      } else {
        ringX = mouseX;
        ringY = mouseY;
        rafId = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible((v) => (v ? v : true));
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX - 3.5}px, ${mouseY - 3.5}px, 0)`;
      }
      scheduleTick();
    };

    const onMouseLeave = () => {
      setVisible(false);
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const hoverTarget = target.closest("a, button, [data-cursor-hover]") as HTMLElement | null;
      const cursorLabel = (target.closest("[data-cursor-label]") as HTMLElement | null)?.dataset.cursorLabel || null;
      setLabel((prev) => (prev === cursorLabel ? prev : cursorLabel));

      if (ringRef.current) {
        if (hoverTarget || cursorLabel) {
          ringRef.current.classList.add("cursor-hover");
        } else {
          ringRef.current.classList.remove("cursor-hover");
        }
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("mouseover", onMouseOver, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("mouseover", onMouseOver);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [shouldReduceMotion]);

  if (shouldReduceMotion) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`cursor-dot transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`cursor-ring flex items-center justify-center transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        {label && (
          <span className="font-mono-tech text-[9px] uppercase tracking-wider text-cyan-200 whitespace-nowrap select-none">
            {label}
          </span>
        )}
      </div>
    </>
  );
}
