"use client";

import { useEffect, useRef } from "react";

import { insideInnerScroller, isEditable } from "@/lib/effects/dom";

import type { FxProps } from "../effects-provider";

const TURN_MS = 240;

/**
 * Book flip: a wheel gesture turns the page. The page folds away on a top hinge, the scroll
 * position jumps while it is edge-on, and the next page folds down. Inner scrollers, text
 * fields and still-image devices keep normal scrolling.
 */
export default function Book({ still }: FxProps) {
  const shade = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (still) return;
    const page = document.getElementById("main-content")?.parentElement ?? document.body;
    let busy = false;
    let acc = 0;
    let reset = 0;

    const turn = (dir: 1 | -1) => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const next = Math.min(max, Math.max(0, window.scrollY + dir * window.innerHeight * 0.85));
      if (Math.abs(next - window.scrollY) < 4) return;
      busy = true;
      const prevOrigin = page.style.transformOrigin;
      const prevPersp = document.body.style.perspective;
      document.body.style.perspective = "1600px";
      page.style.transformOrigin = dir === 1 ? "50% 0%" : "50% 100%";
      const out = page.animate(
        [{ transform: "rotateX(0deg)" }, { transform: `rotateX(${dir * 78}deg)` }],
        { duration: TURN_MS, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" },
      );
      shade.current?.animate(
        [{ opacity: 0 }, { opacity: 0.55 }],
        { duration: TURN_MS, easing: "ease-in", fill: "forwards" },
      );
      out.onfinish = () => {
        window.scrollTo({ top: next, behavior: "instant" });
        page.style.transformOrigin = dir === 1 ? "50% 100%" : "50% 0%";
        const back = page.animate(
          [{ transform: `rotateX(${-dir * 78}deg)` }, { transform: "rotateX(0deg)" }],
          { duration: TURN_MS, easing: "cubic-bezier(.1,.5,.4,1)", fill: "none" },
        );
        shade.current?.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: TURN_MS, fill: "forwards" });
        back.onfinish = () => {
          out.cancel();
          page.style.transformOrigin = prevOrigin;
          document.body.style.perspective = prevPersp;
          busy = false;
        };
      };
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      if (isEditable(event.target) || insideInnerScroller(event.target)) return;
      event.preventDefault();
      if (busy) return;
      acc += event.deltaY;
      window.clearTimeout(reset);
      reset = window.setTimeout(() => {
        acc = 0;
      }, 160);
      if (Math.abs(acc) > 40) {
        const dir = acc > 0 ? 1 : -1;
        acc = 0;
        turn(dir);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.clearTimeout(reset);
      page.getAnimations().forEach((a) => a.cancel());
      document.body.style.perspective = "";
    };
  }, [still]);

  if (still) return null;
  return (
    <div
      ref={shade}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[40] opacity-0"
      style={{ background: "linear-gradient(to bottom, rgba(0,0,0,.5), transparent 35%, transparent 65%, rgba(0,0,0,.5))" }}
    />
  );
}
