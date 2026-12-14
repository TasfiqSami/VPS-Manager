"use client";

import { useEffect, useRef } from "react";

import { scrollProgress, themeColor } from "@/lib/effects/dom";

import type { FxProps } from "../effects-provider";
import { useFrameLoop } from "../use-frame-loop";

/** Pour scroll: liquid rises with scroll progress, with two layers of drifting waves. */
export default function Pour({ still, onSlow }: FxProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const colors = useRef({ a: "", b: "" });

  const wake = useFrameLoop(
    (now) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return false;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = canvas.width / w;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Ease towards the scroll position so the liquid sloshes instead of snapping.
      const target = scrollProgress();
      progress.current += (target - progress.current) * 0.12;
      if (progress.current < 0.004) return Math.abs(target - progress.current) > 0.001;
      const level = h - progress.current * h * 0.92;
      const t = now / 1000;
      const layers = [
        { color: colors.current.b, amp: 14, len: 0.011, speed: 1.1, lift: -10, alpha: 0.22 },
        { color: colors.current.a, amp: 10, len: 0.017, speed: -1.6, lift: 0, alpha: 0.26 },
      ];
      for (const layer of layers) {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 12) {
          const y = level + layer.lift + Math.sin(x * layer.len + t * layer.speed) * layer.amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.globalAlpha = layer.alpha;
        ctx.fillStyle = layer.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Keep animating the surface while there is liquid on screen.
      return true;
    },
    onSlow,
    !still,
  );

  useEffect(() => {
    if (still) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    resize();
    colors.current = { a: themeColor("aurora-2"), b: themeColor("aurora-1") };
    const onScroll = () => wake();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
    };
  }, [still, wake]);

  if (still) {
    // Still image: a calm static pool along the bottom edge.
    return (
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[40] h-24"
        style={{
          background:
            "linear-gradient(to top, hsl(var(--aurora-2) / 0.25), hsl(var(--aurora-1) / 0.12) 60%, transparent)",
        }}
      />
    );
  }
  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[40] h-full w-full" />;
}
