"use client";

export default function ScrollProgress({ progress }: { progress: number }) {
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[9999] origin-left bg-gradient-to-r from-white via-[#38e8ff] to-white transition-transform duration-100 ease-out pointer-events-none"
      style={{ transform: `scaleX(${clamped})` }}
    />
  );
}
