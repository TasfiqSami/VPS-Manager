"use client";

import { useEffect, useRef } from "react";

import { scrollProgress } from "@/lib/effects/dom";
import { skyAt } from "@/lib/effects/sunset";

import type { FxProps } from "../effects-provider";

// Deterministic star field (no Math.random: identical on every render).
const STARS = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 47.3) % 100,
  y: (i * 29.7) % 60,
  r: 0.8 + ((i * 13) % 10) / 10,
}));
const STAR_BG = STARS.map(
  (s) => `radial-gradient(circle at ${s.x.toFixed(1)}% ${s.y.toFixed(1)}%, #fff ${s.r}px, transparent ${s.r + 0.6}px)`,
).join(",");

/** Sunset scroll: sky colours, sun, moon and stars driven by scroll progress. */
export default function Sunset({ still }: FxProps) {
  const sky = useRef<HTMLDivElement>(null);
  const sun = useRef<HTMLDivElement>(null);
  const moon = useRef<HTMLDivElement>(null);
  const stars = useRef<HTMLDivElement>(null);
  const tint = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const paint = (progress: number) => {
      const s = skyAt(progress);
      if (sky.current) {
        sky.current.style.background = `linear-gradient(to bottom, hsl(${s.top}), hsl(${s.bottom}))`;
      }
      if (sun.current) {
        sun.current.style.transform = `translate3d(0, ${(s.sunDrop * 70).toFixed(1)}vh, 0)`;
        sun.current.style.opacity = String(s.sunOpacity);
      }
      if (moon.current) moon.current.style.opacity = String(s.moonOpacity);
      if (stars.current) stars.current.style.opacity = String(s.starsOpacity);
      if (tint.current) tint.current.style.opacity = String(s.nightTint);
    };
    if (still) {
      paint(0.5);
      return;
    }
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        paint(scrollProgress());
      });
    };
    paint(scrollProgress());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [still]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[40] overflow-hidden">
      {/* Kept translucent so text underneath stays readable at every scroll position. */}
      <div ref={sky} className="absolute inset-0 opacity-[0.22]" />
      <div ref={stars} className="absolute inset-0 opacity-0" style={{ backgroundImage: STAR_BG }} />
      <div
        ref={sun}
        className="absolute right-[12%] top-[10vh] h-24 w-24 rounded-full will-change-transform"
        style={{
          background: "radial-gradient(circle, #fff7c2 0%, #ffb347 45%, rgba(255,120,60,0) 72%)",
          boxShadow: "0 0 80px 30px rgba(255,160,70,0.35)",
        }}
      />
      <div
        ref={moon}
        className="absolute right-[14%] top-[12vh] h-14 w-14 rounded-full opacity-0"
        style={{ background: "radial-gradient(circle at 35% 35%, #fff, #c9d4ff 60%, #8b97d6)", boxShadow: "0 0 40px 10px rgba(180,195,255,0.35)" }}
      />
      <div ref={tint} className="absolute inset-0 bg-[#050818] opacity-0" />
    </div>
  );
}
