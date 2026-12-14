"use client";

import { useEffect } from "react";

import type { FxProps } from "../effects-provider";

const MAX_TURN = 38;

/** Follow text: every letter of a `FollowHeading` rotates to face the cursor. */
export default function Follow({ still }: FxProps) {
  useEffect(() => {
    if (still) return;
    let raf = 0;
    let x = -1;
    let y = -1;
    const paint = () => {
      raf = 0;
      const letters = document.querySelectorAll<HTMLElement>("[data-follow-letter]");
      for (const el of letters) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const deg = (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
        // Letters tip toward the cursor; fold the angle into a readable +/- range.
        let turn = ((deg + 90 + 540) % 360) - 180;
        turn = Math.max(-MAX_TURN, Math.min(MAX_TURN, turn * 0.5));
        el.style.transform = `rotate(${turn.toFixed(1)}deg)`;
      }
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
      document.querySelectorAll<HTMLElement>("[data-follow-letter]").forEach((el) => {
        el.style.transform = "";
      });
    };
  }, [still]);
  return null;
}
