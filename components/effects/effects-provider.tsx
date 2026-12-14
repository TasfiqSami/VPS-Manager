"use client";

import dynamic from "next/dynamic";
import { createContext, type ComponentType, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { isSlowDevice, readDeviceSignals } from "@/lib/effects/device";
import { DEFAULT_EFFECT, EFFECTS, parseEffect, type EffectId } from "@/lib/effects/registry";

import { EffectsDock } from "./effects-dock";

const STORAGE_KEY = "vantage.effect";

const load = (loader: () => Promise<{ default: ComponentType<FxProps> }>) =>
  dynamic(loader, { ssr: false });

export interface FxProps {
  /** Render a still image instead of animating (slow phone, reduced motion, or watchdog tripped). */
  still: boolean;
  /** Called when the effect cannot hold 60 fps. */
  onSlow: () => void;
}

const FX: Partial<Record<EffectId, ComponentType<FxProps>>> = {
  shatter: load(() => import("./fx/shatter")),
  silk: load(() => import("./fx/silk")),
  flashlight: load(() => import("./fx/flashlight")),
  pour: load(() => import("./fx/pour")),
  ripple: load(() => import("./fx/ripple")),
  trail: load(() => import("./fx/trail")),
  sunset: load(() => import("./fx/sunset")),
  follow: load(() => import("./fx/follow")),
  book: load(() => import("./fx/book")),
  glass: load(() => import("./fx/glass")),
};

interface EffectsContextValue {
  effect: EffectId;
  setEffect: (effect: EffectId) => void;
  still: boolean;
}

const EffectsContext = createContext<EffectsContextValue>({ effect: "off", setEffect: () => {}, still: true });

export const useEffects = () => useContext(EffectsContext);

function readStored(): EffectId {
  try {
    return parseEffect(window.localStorage.getItem(STORAGE_KEY)) ?? DEFAULT_EFFECT;
  } catch {
    return DEFAULT_EFFECT;
  }
}

export function EffectsProvider({ children }: { children: ReactNode }) {
  const [effect, setEffectState] = useState<EffectId>("off");
  const [slowDevice, setSlowDevice] = useState(true);
  const [tripped, setTripped] = useState(false);

  useEffect(() => {
    setSlowDevice(isSlowDevice(readDeviceSignals()));
    setEffectState(readStored());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setSlowDevice(isSlowDevice(readDeviceSignals()));
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.effect = effect;
    return () => {
      delete document.documentElement.dataset.effect;
    };
  }, [effect]);

  const setEffect = useCallback((next: EffectId) => {
    setTripped(false);
    setEffectState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode: the choice just lasts for this visit */
    }
  }, []);

  const onSlow = useCallback(() => {
    setTripped(true);
    toast.message("Effect switched to a still image to keep the panel smooth.");
  }, []);

  const still = slowDevice || tripped;
  const Active = FX[effect];
  const value = useMemo(() => ({ effect, setEffect, still }), [effect, setEffect, still]);

  return (
    <EffectsContext.Provider value={value}>
      {children}
      {Active ? <Active key={`${effect}:${still}`} still={still} onSlow={onSlow} /> : null}
      <EffectsDock effects={EFFECTS} />
    </EffectsContext.Provider>
  );
}
