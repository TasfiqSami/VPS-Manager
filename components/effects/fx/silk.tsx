"use client";

import { useEffect, useRef } from "react";

import { themeColor } from "@/lib/effects/dom";

import type { FxProps } from "../effects-provider";
import { useFrameLoop } from "../use-frame-loop";

const COLS = 26;
const ROWS = 12;
const HEIGHT = 200;

interface Point {
  x: number;
  y: number;
  px: number;
  py: number;
  pinned: boolean;
}

/** Silk page: a verlet cloth pinned along the top edge; the cursor drags it and it swings back. */
export default function Silk({ still, onSlow }: FxProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const points = useRef<Point[]>([]);
  const pointer = useRef({ x: -999, y: -999, vx: 0, vy: 0, active: false });
  const colors = useRef({ a: "", b: "", c: "" });

  const draw = (ctx: CanvasRenderingContext2D, w: number) => {
    ctx.clearRect(0, 0, w, HEIGHT + 80);
    const at = (c: number, r: number) => points.current[r * COLS + c] as Point;
    for (let r = 0; r < ROWS - 1; r += 1) {
      const t = r / (ROWS - 1);
      for (let c = 0; c < COLS - 1; c += 1) {
        const a = at(c, r);
        const b = at(c + 1, r);
        const d = at(c + 1, r + 1);
        const e = at(c, r + 1);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(d.x, d.y);
        ctx.lineTo(e.x, e.y);
        ctx.closePath();
        // Shade by how stretched the cell is, so folds catch the light.
        const fold = Math.abs(b.y - a.y) + Math.abs(e.x - a.x) * 0.3;
        ctx.globalAlpha = Math.min(0.3, 0.07 + fold * 0.012) * (1 - t * 0.55);
        ctx.fillStyle = (c + r) % 3 === 0 ? colors.current.a : (c + r) % 3 === 1 ? colors.current.b : colors.current.c;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  const wake = useFrameLoop(
    () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return false;
      const w = window.innerWidth;
      const dpr = canvas.width / w;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const spacingY = HEIGHT / (ROWS - 1);
      const spacingX = w / (COLS - 1);
      const p = pointer.current;
      let energy = 0;
      for (const pt of points.current) {
        if (pt.pinned) continue;
        const vx = (pt.x - pt.px) * 0.985;
        const vy = (pt.y - pt.py) * 0.985;
        pt.px = pt.x;
        pt.py = pt.y;
        pt.x += vx;
        pt.y += vy + 0.18;
        if (p.active) {
          const dx = pt.x - p.x;
          const dy = pt.y - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 120 * 120) {
            const f = 1 - Math.sqrt(d2) / 120;
            pt.x += p.vx * f * 0.5;
            pt.y += p.vy * f * 0.5;
          }
        }
        energy += Math.abs(vx) + Math.abs(vy);
      }
      p.vx *= 0.8;
      p.vy *= 0.8;
      for (let iter = 0; iter < 3; iter += 1) {
        for (let r = 0; r < ROWS; r += 1) {
          for (let c = 0; c < COLS; c += 1) {
            const a = points.current[r * COLS + c] as Point;
            if (c < COLS - 1) relax(a, points.current[r * COLS + c + 1] as Point, spacingX);
            if (r < ROWS - 1) relax(a, points.current[(r + 1) * COLS + c] as Point, spacingY);
          }
        }
      }
      draw(ctx, w);
      // Sleep when the cloth is hanging still; the next pointer move wakes it.
      return energy > 0.6 || p.active;
    },
    onSlow,
    !still,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const w = window.innerWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round((HEIGHT + 80) * dpr);
      const spacingX = w / (COLS - 1);
      const spacingY = HEIGHT / (ROWS - 1);
      points.current = [];
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) {
          const x = c * spacingX;
          const y = r * spacingY;
          points.current.push({ x, y, px: x, py: y, pinned: r === 0 });
        }
      }
    };
    resize();
    colors.current = { a: themeColor("aurora-1"), b: themeColor("aurora-2"), c: themeColor("aurora-3") };
    const ctx = canvas.getContext("2d");
    if (still) {
      // Still image: the settled cloth, drawn once.
      if (ctx) {
        const dpr = canvas.width / window.innerWidth;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw(ctx, window.innerWidth);
      }
      return;
    }
    let idle = 0;
    const onMove = (event: PointerEvent) => {
      const p = pointer.current;
      if (p.x > -900) {
        p.vx = event.clientX - p.x;
        p.vy = event.clientY - p.y;
      }
      p.x = event.clientX;
      p.y = event.clientY;
      p.active = event.clientY < HEIGHT + 60;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        p.active = false;
      }, 120);
      if (p.active) wake();
    };
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    wake();
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.clearTimeout(idle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, wake]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[40] w-full"
      style={{ height: HEIGHT + 80 }}
    />
  );
}

function relax(a: Point, b: Point, rest: number) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 0.0001;
  const diff = (dist - rest) / dist;
  const ax = a.pinned ? 0 : b.pinned ? 1 : 0.5;
  const bx = b.pinned ? 0 : a.pinned ? 1 : 0.5;
  a.x += dx * diff * ax;
  a.y += dy * diff * ax;
  b.x -= dx * diff * bx;
  b.y -= dy * diff * bx;
}
