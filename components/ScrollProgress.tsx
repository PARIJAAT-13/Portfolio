"use client";

import { useEffect, useRef } from "react";

/**
 * Self-contained DOM scroll progress indicator updated via RAF transform
 * so scrolling never triggers React re-renders in PortfolioWorkspace.
 */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateBar = () => {
      rafId = 0;
      const bar = barRef.current;
      if (!bar) return;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const clamped = docH > 0 ? Math.max(0, Math.min(1, window.scrollY / docH)) : 0;
      bar.style.transform = `scaleX(${clamped})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateBar);
      }
    };

    updateBar();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[9999] origin-left bg-gradient-to-r from-white via-[#38e8ff] to-white pointer-events-none"
      style={{ transform: "scaleX(0)" }}
    />
  );
}
