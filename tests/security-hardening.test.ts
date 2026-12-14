import { beforeEach, describe, expect, it } from "vitest";

import { consumeRateLimit, rateLimitStoreSize, resetRateLimits } from "@/lib/api/rate-limit";
import { vpsIdSchema } from "@/lib/virtualizor/validators";

describe("rate limit hygiene", () => {
  beforeEach(() => resetRateLimits());

  it("drops expired keys so the counter map cannot grow forever", () => {
    const rule = { max: 5, windowSeconds: 1 };
    for (let i = 0; i < 5_100; i += 1) consumeRateLimit(`ip-${i}`, rule, 1_000);
    expect(rateLimitStoreSize()).toBeGreaterThan(5_000);
    consumeRateLimit("fresh", rule, 10_000);
    expect(rateLimitStoreSize()).toBeLessThan(10);
  });

  it("blocks after the limit within the window", () => {
    const rule = { max: 2, windowSeconds: 60 };
    expect(consumeRateLimit("a", rule, 0).allowed).toBe(true);
    expect(consumeRateLimit("a", rule, 1).allowed).toBe(true);
    expect(consumeRateLimit("a", rule, 2).allowed).toBe(false);
  });
});

describe("VPS id validation", () => {
  it("accepts digits only", () => {
    expect(vpsIdSchema.safeParse("871").success).toBe(true);
    for (const bad of ["", "1&act=x", "../1", "1 2", "-1", "1.5"]) {
      expect(vpsIdSchema.safeParse(bad).success).toBe(false);
    }
  });
});
