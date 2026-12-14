import { describe, expect, it } from "vitest";

import { isSlowDevice, type DeviceSignals } from "@/lib/effects/device";
import { FrameBudget } from "@/lib/effects/frame-budget";
import { DEFAULT_EFFECT, EFFECTS, EFFECT_IDS, parseEffect } from "@/lib/effects/registry";
import { buildShards } from "@/lib/effects/shards";
import { clamp01, skyAt } from "@/lib/effects/sunset";

const fast: DeviceSignals = {
  reducedMotion: false,
  saveData: false,
  cores: 8,
  memoryGb: 8,
  coarsePointer: false,
};

describe("registry", () => {
  it("lists every effect id once, with metadata", () => {
    expect(EFFECTS.map((e) => e.id)).toEqual([...EFFECT_IDS]);
    expect(EFFECT_IDS).toHaveLength(11);
    expect(parseEffect("silk")).toBe("silk");
    expect(parseEffect("nope")).toBeUndefined();
    expect(parseEffect(null)).toBeUndefined();
    expect(parseEffect(DEFAULT_EFFECT)).toBe(DEFAULT_EFFECT);
  });
});

describe("isSlowDevice", () => {
  it("keeps animation on capable devices", () => {
    expect(isSlowDevice(fast)).toBe(false);
  });
  it("falls back to still images for reduced motion and data saver", () => {
    expect(isSlowDevice({ ...fast, reducedMotion: true })).toBe(true);
    expect(isSlowDevice({ ...fast, saveData: true })).toBe(true);
  });
  it("falls back on weak hardware, stricter on phones", () => {
    expect(isSlowDevice({ ...fast, cores: 2 })).toBe(true);
    expect(isSlowDevice({ ...fast, memoryGb: 2 })).toBe(true);
    expect(isSlowDevice({ ...fast, coarsePointer: true, cores: 4 })).toBe(true);
    expect(isSlowDevice({ ...fast, coarsePointer: true, cores: 8, memoryGb: 8 })).toBe(false);
    expect(isSlowDevice({ ...fast, cores: undefined, memoryGb: undefined })).toBe(false);
  });
});

describe("FrameBudget", () => {
  const run = (budget: FrameBudget, frames: number, dt: number) => {
    let tripped = false;
    for (let i = 0; i < frames; i += 1) tripped = budget.push(dt) || tripped;
    return tripped;
  };
  it("stays quiet at 60 fps", () => {
    expect(run(new FrameBudget(), 600, 16.7)).toBe(false);
  });
  it("trips when most frames are slow", () => {
    expect(run(new FrameBudget(), 400, 40)).toBe(true);
  });
  it("ignores long gaps from hidden tabs", () => {
    expect(run(new FrameBudget(), 400, 2000)).toBe(false);
  });
  it("ignores the warm-up frames", () => {
    const b = new FrameBudget(20, 120, 0.4, 30);
    expect(run(b, 30, 100)).toBe(false);
  });
});

describe("buildShards", () => {
  it("is deterministic and tiles the area with triangles", () => {
    const a = buildShards(800, 600, 6, 4, 3);
    const b = buildShards(800, 600, 6, 4, 3);
    expect(a).toEqual(b);
    expect(a).toHaveLength(6 * 4 * 2);
    for (const s of a) {
      expect(s.width).toBeGreaterThan(0);
      expect(s.height).toBeGreaterThan(0);
      expect(s.clip.startsWith("polygon(")).toBe(true);
    }
  });
  it("covers the whole rectangle (triangle areas sum to its area)", () => {
    const shards = buildShards(800, 600, 6, 4, 11);
    const area = shards.reduce((sum, s) => {
      const nums = [...s.clip.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
      const [p, q, r] = nums as [readonly [number, number], readonly [number, number], readonly [number, number]];
      return sum + Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2;
    }, 0);
    expect(area).toBeGreaterThan(800 * 600 * 0.99);
    expect(area).toBeLessThan(800 * 600 * 1.01);
  });
});

describe("skyAt", () => {
  it("goes from day to night as progress grows", () => {
    const day = skyAt(0);
    const night = skyAt(1);
    expect(day.starsOpacity).toBe(0);
    expect(day.sunOpacity).toBe(1);
    expect(night.starsOpacity).toBe(1);
    expect(night.sunOpacity).toBe(0);
    expect(night.moonOpacity).toBe(1);
    expect(night.nightTint).toBeGreaterThan(day.nightTint);
  });
  it("clamps out-of-range progress and never exceeds the tint cap", () => {
    expect(skyAt(-5)).toEqual(skyAt(0));
    expect(skyAt(9)).toEqual(skyAt(1));
    expect(skyAt(1).nightTint).toBeLessThanOrEqual(0.42);
    expect(clamp01(2)).toBe(1);
  });
});
