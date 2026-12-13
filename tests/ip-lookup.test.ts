import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { geoLookupEnabled, isPublicIp, parseIpWho } from "@/lib/geo/ip-lookup";

describe("isPublicIp", () => {
  it("rejects private and reserved ranges", () => {
    for (const ip of ["10.0.0.1", "127.0.0.1", "192.168.1.5", "172.16.0.1", "169.254.1.1", "100.64.0.1", "::1", "fd00::1", "nope"]) {
      expect(isPublicIp(ip)).toBe(false);
    }
  });
  it("accepts public addresses", () => {
    expect(isPublicIp("160.25.5.101")).toBe(true);
    expect(isPublicIp("8.8.8.8")).toBe(true);
    expect(isPublicIp("2001:4860:4860::8888")).toBe(true);
  });
});

describe("parseIpWho", () => {
  it("maps the ipwho.is response", () => {
    const geo = parseIpWho("8.8.8.8", {
      success: true,
      country: "United States",
      country_code: "US",
      region: "California",
      city: "Mountain View",
      flag: { emoji: "🇺🇸" },
      connection: { asn: 15169, org: "Google LLC", isp: "Google LLC", domain: "google.com" },
      timezone: { id: "America/Los_Angeles" },
    });
    expect(geo).toMatchObject({ country: "United States", region: "California", asn: 15169, isp: "Google LLC", timezone: "America/Los_Angeles" });
  });
  it("returns null for failures", () => {
    expect(parseIpWho("1.1.1.1", { success: false, message: "limit" })).toBeNull();
    expect(parseIpWho("1.1.1.1", null)).toBeNull();
  });
});

describe("geoLookupEnabled", () => {
  it("is on by default and can be switched off", () => {
    expect(geoLookupEnabled({})).toBe(true);
    expect(geoLookupEnabled({ IP_GEO_LOOKUP: "on" })).toBe(true);
    for (const value of ["off", "OFF", "false", "0"]) expect(geoLookupEnabled({ IP_GEO_LOOKUP: value })).toBe(false);
  });
});
