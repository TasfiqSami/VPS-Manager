import { describe, expect, it } from "vitest";

import { safeNextPath } from "@/lib/safe-redirect";

describe("safeNextPath", () => {
  it("keeps same-site paths", () => {
    expect(safeNextPath("/vps")).toBe("/vps");
    expect(safeNextPath("/monitoring?range=1h")).toBe("/monitoring?range=1h");
  });
  it("falls back for missing or external targets", () => {
    for (const bad of [null, undefined, "", "vps", "https://evil.example", "//evil.example", "/\\evil.example", "/a\nb"]) {
      expect(safeNextPath(bad)).toBe("/");
    }
  });
});
