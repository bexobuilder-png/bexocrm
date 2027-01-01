"use client";

import { useEffect, useRef } from "react";

const BLOBS = [
  { x: 59.99, y: 56.28, seed: 44 },
  { x: 37.64, y: 65.55, seed: 45 },
  { x: 47.49, y: 17.81, seed: 46 },
  { x: 71.43, y: 85.13, seed: 47 },
  { x: 12.15, y: 40.39, seed: 48 },
] as const;

function phase(seed: number, salt: number) {
  // Stable hash: phases are generated once from each blob's seed, never
  // from animated values, so motion stays smooth instead of flickering.
  const value = Math.sin(seed * 127.1 + salt * 311.7) * 43758.5453;
  return (value - Math.floor(value)) * Math.PI * 2;
}

export function GlacierBackground() {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    let frame = 0;
    let start: number | undefined;
    const amt = 0.55;
    const dir = 1;

    const animate = (now: number) => {
      start ??= now;
      const t = (now - start) / 1000;
      const ph = t * 0.30;
      const spin = ph * dir;

      BLOBS.forEach((blob, index) => {
        const p = phase(blob.seed, 1);
        const p2 = phase(blob.seed, 2);
        const x = blob.x + (Math.sin(spin * 0.55 + p) - Math.sin(p)) * 14 * amt;
        const y = blob.y + (Math.sin(spin * 0.43 + p2) - Math.sin(p2)) * 14 * amt;
        element.style.setProperty(`--glacier-${index + 1}-x`, `${x}%`);
        element.style.setProperty(`--glacier-${index + 1}-y`, `${y}%`);
      });

      frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return <div ref={elementRef} className="glacier-background" aria-hidden="true" />;
}
