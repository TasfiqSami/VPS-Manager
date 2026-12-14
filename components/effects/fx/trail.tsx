"use client";

import { useEffect, useRef } from "react";

import { TRAIL_IMAGES } from "@/lib/effects/trail-images";

import type { FxProps } from "../effects-provider";

const POOL = 10;
const STEP = 80;

/**
 * Photo trail: cards drop along the cursor path and fade. A fixed pool of elements is reused
 * and animated with the Web Animations API (transform and opacity only, so it stays on the
 * compositor). Uses images from lib/effects/trail-images.ts, or themed gradient cards.
 */
export default function Trail({ still }: FxProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root || still) return;
    const cards = Array.from(root.children) as HTMLElement[];
    let index = 0;
    let lastX = -999;
    let lastY = -999;
    const onMove = (event: PointerEvent) => {
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (dx * dx + dy * dy < STEP * STEP) return;
      const angle = Math.atan2(dy, dx);
      lastX = event.clientX;
      lastY = event.clientY;
      const card = cards[index % POOL];
      index += 1;
      if (!card) return;
      const tilt = (Math.sin(index * 1.7) * 14).toFixed(1);
      const drift = Math.cos(angle) * 18;
      card.getAnimations().forEach((a) => a.cancel());
      card.style.left = `${event.clientX - 36}px`;
      card.style.top = `${event.clientY - 46}px`;
      card.animate(
        [
          { transform: `translate3d(0,-14px,0) rotate(${tilt}deg) scale(.6)`, opacity: 0 },
          { transform: `translate3d(0,0,0) rotate(${tilt}deg) scale(1)`, opacity: 1, offset: 0.18 },
          { transform: `translate3d(${drift}px,36px,0) rotate(${tilt}deg) scale(.96)`, opacity: 0 },
        ],
        { duration: 1100, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" },
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [still]);

  if (still) return null;
  return (
    <div ref={host} aria-hidden className="pointer-events-none fixed inset-0 z-[40] overflow-hidden">
      {Array.from({ length: POOL }, (_, i) => {
        const image = TRAIL_IMAGES.length ? TRAIL_IMAGES[i % TRAIL_IMAGES.length] : undefined;
        return (
          <div
            key={i}
            className="absolute h-[92px] w-[72px] rounded-lg border border-white/30 opacity-0 shadow-lg will-change-transform"
            style={
              image
                ? { backgroundImage: `url(${image})`, backgroundSize: "cover", backgroundPosition: "center" }
                : {
                    background: `linear-gradient(${150 + i * 24}deg, hsl(var(--aurora-${(i % 3) + 1}) / .9), hsl(var(--aurora-${((i + 1) % 3) + 1}) / .55))`,
                  }
            }
          />
        );
      })}
    </div>
  );
}
