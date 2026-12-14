"use client";

import { Check, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { EffectMeta } from "@/lib/effects/registry";
import { cn } from "@/lib/utils";

import { useEffects } from "./effects-provider";

/** Always-visible switcher, above every effect overlay, so no effect can trap the user. */
export function EffectsDock({ effects }: { effects: readonly EffectMeta[] }) {
  const { effect, setEffect, still } = useEffects();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} data-effects-dock className="fixed bottom-4 right-4 z-[100] flex flex-col items-end gap-2">
      {open ? (
        <div
          role="listbox"
          aria-label="Visual effect"
          className="w-72 overflow-hidden rounded-card border border-border bg-surface-overlay/95 p-1.5 shadow-xl backdrop-blur-xl"
        >
          {still && effect !== "off" ? (
            <p className="px-2.5 pb-1.5 pt-1 text-2xs text-content-subtle">
              Showing still images on this device to keep things fast.
            </p>
          ) : null}
          {effects.map((item) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={item.id === effect}
              onClick={() => {
                setEffect(item.id);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-start gap-2 rounded-control px-2.5 py-2 text-left transition-colors hover:bg-surface-muted",
                item.id === effect && "bg-primary-soft",
              )}
            >
              <span className="mt-0.5 h-4 w-4 shrink-0 text-primary">
                {item.id === effect ? <Check className="h-4 w-4" /> : null}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-content">{item.label}</span>
                <span className="block text-2xs text-content-muted">{item.blurb}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}
      <button
        type="button"
        aria-label="Visual effects"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface-overlay/90 text-primary shadow-lg backdrop-blur-xl transition-transform hover:scale-105"
      >
        <Sparkles className="h-4 w-4" />
      </button>
    </div>
  );
}
