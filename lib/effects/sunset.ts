export interface SkyState {
  /** Sky gradient stops as `h s% l%` triplets (use inside `hsl(... / a)`). */
  top: string;
  bottom: string;
  /** 0..1, how far the sun has dropped (0 = high, 1 = below the horizon). */
  sunDrop: number;
  sunOpacity: number;
  moonOpacity: number;
  starsOpacity: number;
  /** 0..1 darkness of the tint laid over the page. */
  nightTint: number;
}

interface Key {
  at: number;
  top: [number, number, number];
  bottom: [number, number, number];
}

const KEYS: Key[] = [
  { at: 0, top: [205, 85, 78], bottom: [40, 95, 82] }, // bright day
  { at: 0.45, top: [262, 70, 56], bottom: [18, 95, 62] }, // sunset
  { at: 0.72, top: [250, 62, 26], bottom: [335, 70, 40] }, // dusk
  { at: 1, top: [232, 70, 9], bottom: [248, 60, 16] }, // night
];

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

function mix(a: [number, number, number], b: [number, number, number], t: number): string {
  // Hue is interpolated the short way round so it never sweeps through the whole wheel.
  let dh = b[0] - a[0];
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  const h = (a[0] + dh * t + 360) % 360;
  return `${h.toFixed(0)} ${lerp(a[1], b[1], t).toFixed(0)}% ${lerp(a[2], b[2], t).toFixed(0)}%`;
}

/** Everything the sunset effect draws, as a pure function of scroll progress (0..1). */
export function skyAt(progress: number): SkyState {
  const p = clamp01(progress);
  let from = KEYS[0] as Key;
  let to = KEYS[KEYS.length - 1] as Key;
  for (let i = 0; i < KEYS.length - 1; i += 1) {
    const a = KEYS[i] as Key;
    const b = KEYS[i + 1] as Key;
    if (p >= a.at && p <= b.at) {
      from = a;
      to = b;
      break;
    }
  }
  const span = to.at - from.at || 1;
  const t = clamp01((p - from.at) / span);
  return {
    top: mix(from.top, to.top, t),
    bottom: mix(from.bottom, to.bottom, t),
    sunDrop: clamp01(p / 0.78),
    sunOpacity: clamp01(1 - (p - 0.7) / 0.12),
    moonOpacity: clamp01((p - 0.8) / 0.15),
    starsOpacity: clamp01((p - 0.55) / 0.3),
    nightTint: clamp01((p - 0.35) / 0.65) * 0.42,
  };
}
