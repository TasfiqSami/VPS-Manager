"use client";

import { useCallback, useEffect, useRef } from "react";

import { FrameBudget } from "@/lib/effects/frame-budget";

/**
 * requestAnimationFrame loop shared by the canvas effects. Pauses while the tab is hidden and
 * reports `onSlow` once if the effect cannot hold its frame budget. `tick` returns false to
 * stop the loop (call the returned `wake` to start it again).
 */
export function useFrameLoop(
  tick: (now: number, dt: number) => boolean | void,
  onSlow: () => void,
  active: boolean,
) {
  const tickRef = useRef(tick);
  const slowRef = useRef(onSlow);
  tickRef.current = tick;
  slowRef.current = onSlow;
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = 0;
    let running = false;
    const budget = new FrameBudget();

    const frame = (now: number) => {
      const dt = last ? now - last : 16.7;
      last = now;
      if (budget.push(dt)) {
        running = false;
        slowRef.current();
        return;
      }
      const keepGoing = tickRef.current(now, Math.min(dt, 50));
      if (keepGoing === false || document.hidden) {
        running = false;
        last = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (running || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;
    const onVisibility = () => wake();
    document.addEventListener("visibilitychange", onVisibility);
    wake();
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(raf);
      running = false;
      wakeRef.current = () => {};
    };
  }, [active]);

  return useCallback(() => wakeRef.current(), []);
}
