export interface DeviceSignals {
  reducedMotion: boolean;
  saveData: boolean;
  /** `navigator.hardwareConcurrency`, when reported. */
  cores: number | undefined;
  /** `navigator.deviceMemory` in GB, when reported (Chromium only). */
  memoryGb: number | undefined;
  /** Touch-first device (phones and tablets). */
  coarsePointer: boolean;
}

/**
 * True when animated effects should be replaced by a still image: the user asked for less
 * motion, data saving is on, or the hardware is unlikely to hold 60 fps. Phones are judged
 * more strictly than desktops because their GPUs throttle sooner.
 */
export function isSlowDevice(signals: DeviceSignals): boolean {
  if (signals.reducedMotion || signals.saveData) return true;
  const { cores, memoryGb } = signals;
  if (memoryGb !== undefined && memoryGb <= 2) return true;
  if (cores !== undefined && cores <= 2) return true;
  if (signals.coarsePointer) {
    if (cores !== undefined && cores <= 4) return true;
    if (memoryGb !== undefined && memoryGb <= 3) return true;
  }
  return false;
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

export function readDeviceSignals(): DeviceSignals {
  const nav = navigator as NavigatorWithHints;
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: nav.connection?.saveData === true,
    cores: typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : undefined,
    memoryGb: typeof nav.deviceMemory === "number" ? nav.deviceMemory : undefined,
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
  };
}
