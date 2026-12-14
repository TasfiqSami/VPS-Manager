"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { buildShards } from "@/lib/effects/shards";

import type { FxProps } from "../effects-provider";

/**
 * Glass shatter: clicking an in-app link freezes a pane of cracked glass over the page, starts
 * the navigation underneath, then lets the shards fall away to reveal the next page.
 */
export default function Shatter({ still }: FxProps) {
  const router = useRouter();

  useEffect(() => {
    if (still) return;
    let running = false;

    const onClick = (event: MouseEvent) => {
      if (running || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      event.preventDefault();
      running = true;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const layer = document.createElement("div");
      layer.setAttribute("aria-hidden", "true");
      layer.style.cssText = "position:fixed;inset:0;z-index:90;pointer-events:none;overflow:hidden";
      const originX = event.clientX;
      const originY = event.clientY;
      const shards = buildShards(w, h, 7, 5, Math.round(originX + originY));
      const nodes = shards.map((shard, i) => {
        const el = document.createElement("div");
        el.style.cssText = `position:absolute;left:${shard.x}px;top:${shard.y}px;width:${shard.width}px;height:${shard.height}px;clip-path:${shard.clip};will-change:transform,opacity;background:linear-gradient(${120 + (i % 7) * 19}deg,hsl(var(--aurora-1)/.34),hsl(var(--aurora-2)/.2) 55%,hsl(var(--surface)/.55));`;
        layer.appendChild(el);
        return { el, shard };
      });
      document.body.appendChild(layer);

      router.push(url.pathname + url.search + url.hash);

      // Let the pane show for a beat, then drop the shards, nearest to the click first.
      window.setTimeout(() => {
        let pending = nodes.length;
        for (const { el, shard } of nodes) {
          const dist = Math.hypot(shard.cx - originX, shard.cy - originY);
          const delay = Math.min(260, dist * 0.35);
          const dx = (shard.cx - originX) * 0.18;
          const spin = (Math.sin(shard.cx) * 50).toFixed(0);
          const anim = el.animate(
            [
              { transform: "translate3d(0,0,0) rotate(0deg)", opacity: 1 },
              { transform: `translate3d(${dx}px,${h * 0.9}px,0) rotate(${spin}deg)`, opacity: 0 },
            ],
            { duration: 820, delay, easing: "cubic-bezier(.55,0,.9,.4)", fill: "forwards" },
          );
          anim.onfinish = () => {
            pending -= 1;
            if (pending === 0) {
              layer.remove();
              running = false;
            }
          };
        }
      }, 140);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [still, router]);

  return null;
}
