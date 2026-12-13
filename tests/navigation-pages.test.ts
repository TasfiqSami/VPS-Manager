import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { NAV_ITEMS } from "@/lib/navigation";

describe("navigation", () => {
  it("never links to a page that does not exist", () => {
    const missing = NAV_ITEMS.map((item) => item.href).filter((href) => {
      const dir = href === "/" ? "" : href;
      return !existsSync(join(process.cwd(), "app", "(dashboard)", dir, "page.tsx"));
    });
    expect(missing).toEqual([]);
  });
});
