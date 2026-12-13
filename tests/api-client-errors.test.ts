import { describe, expect, it } from "vitest";

import { ApiError, isForbiddenError, isPermanentApiError } from "@/lib/api-client";

const make = (status: number, code = "UNKNOWN") => new ApiError("x", { code, status });

describe("api-client error helpers", () => {
  it("treats 401/403/404 as permanent", () => {
    expect(isPermanentApiError(make(401))).toBe(true);
    expect(isPermanentApiError(make(403))).toBe(true);
    expect(isPermanentApiError(make(404))).toBe(true);
  });

  it("allows retry for transient or non-API errors", () => {
    expect(isPermanentApiError(make(502))).toBe(false);
    expect(isPermanentApiError(make(429))).toBe(false);
    expect(isPermanentApiError(new Error("network"))).toBe(false);
    expect(isPermanentApiError(undefined)).toBe(false);
  });

  it("detects a feature the panel refused for this VPS", () => {
    expect(isForbiddenError(make(403))).toBe(true);
    expect(isForbiddenError(make(500, "VIRTUALIZOR_FORBIDDEN"))).toBe(true);
    expect(isForbiddenError(make(500))).toBe(false);
    expect(isForbiddenError(null)).toBe(false);
  });
});

describe("isSessionExpiredError", () => {
  it("only matches an ended session, not other 401s", async () => {
    const { ApiError, isSessionExpiredError } = await import("@/lib/api-client");
    expect(isSessionExpiredError(new ApiError("x", { code: "AUTH_REQUIRED", status: 401 }))).toBe(true);
    expect(isSessionExpiredError(new ApiError("x", { code: "INVALID_CREDENTIALS", status: 401 }))).toBe(false);
    expect(isSessionExpiredError(new Error("x"))).toBe(false);
  });
});
