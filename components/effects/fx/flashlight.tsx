"use client";

import { useEffect, useRef } from "react";

import type { FxProps } from "../effects-provider";

/**
 * Flashlight: near-black overlay with a soft hole at the cursor. It also follows keyboard
 * focus so keyboard users are never left in the dark. Skipped on still devices: a black page
 * is not a useful still image.
 */
export default function Flashlight({ still }: FxProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (still) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    const paint = () => {
      raf = 0;
      el.style.setProperty("--fx", `${x}px`);
      el.style.setProperty("--fy", `${y}px`);
    };
    const move = (nx: number, ny: number) => {
      x = nx;
      y = ny;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onMove = (event: PointerEvent) => move(event.clientX, event.clientY);
    const onFocus = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement) || event.target.closest("[data-effects-dock]")) return;
      const rect = event.target.getBoundingClientRect();
      move(rect.left + rect.width / 2, rect.top + rect.height / 2);
    };
    paint();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("focusin", onFocus);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [still]);

  if (still) return null;
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60]"
      style={{
        background:
          "radial-gradient(circle 240px at var(--fx, 50%) var(--fy, 50%), transparent 0, transparent 38%, rgba(2,3,10,0.82) 72%, rgba(2,3,10,0.985) 100%)",
      }}
    />
  );
}
