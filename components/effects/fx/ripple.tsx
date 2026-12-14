"use client";

import { useEffect, useRef } from "react";

import { themeColor } from "@/lib/effects/dom";

import type { FxProps } from "../effects-provider";
import { useFrameLoop } from "../use-frame-loop";

interface Ring {
  x: number;
  y: number;
  born: number;
  size: number;
}

const LIFE = 1400;
const MAX_RINGS = 14;

/** Pond ripple: rings expand and fade where the cursor travels. Idle = no animation frames. */
export default function Ripple({ still, onSlow }: FxProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rings = useRef<Ring[]>([]);
  const colors = useRef({ a: "", b: "" });
  const lastPoint = useRef({ x: -999, y: -999 });

  const wake = useFrameLoop(
    (now) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return false;
      const dpr = canvas.width / window.innerWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      rings.current = rings.current.filter((ring) => now - ring.born < LIFE);
      for (const ring of rings.current) {
        const t = (now - ring.born) / LIFE;
        const radius = 8 + t * ring.size;
        const alpha = (1 - t) * (1 - t);
        ctx.lineWidth = 2.2 * (1 - t) + 0.4;
        ctx.strokeStyle = colors.current.a;
        ctx.globalAlpha = alpha * 0.55;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = colors.current.b;
        ctx.globalAlpha = alpha * 0.35;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      return rings.current.length > 0;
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
    const spawn = (x: number, y: number, size: number) => {
      rings.current.push({ x, y, born: performance.now(), size });
      if (rings.current.length > MAX_RINGS) rings.current.shift();
      wake();
    };
    const onMove = (event: PointerEvent) => {
      const dx = event.clientX - lastPoint.current.x;
      const dy = event.clientY - lastPoint.current.y;
      if (dx * dx + dy * dy < 28 * 28) return;
      lastPoint.current = { x: event.clientX, y: event.clientY };
      spawn(event.clientX, event.clientY, 90 + Math.min(70, Math.hypot(dx, dy)));
    };
    const onDown = (event: PointerEvent) => spawn(event.clientX, event.clientY, 220);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [still, wake]);

  if (still) return null;
  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[40] h-full w-full" />;
}
