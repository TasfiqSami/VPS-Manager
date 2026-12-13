import "server-only";

import { isIP } from "node:net";

import type { IpGeo } from "./types";

export type { IpGeo } from "./types";

/**
 * Public-IP enrichment (country, region, city, ISP/datacenter, ASN, timezone) via the
 * free ipwho.is HTTPS API. Only a public IP address is ever sent, never credentials,
 * hostnames or anything else about the account. Results are cached in memory because
 * the free tier is rate limited and this data almost never changes.
 */

const OK_TTL_MS = 24 * 60 * 60 * 1000;
const FAIL_TTL_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 4_000;

const cache = new Map<string, { at: number; ttl: number; value: IpGeo | null }>();
const inflight = new Map<string, Promise<IpGeo | null>>();

/** True for loopback, private, link-local, CGNAT and other non-routable addresses. */
export function isPublicIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) {
    const [a = 0, b = 0] = ip.split(".").map(Number);
    if (a === 10 || a === 127 || a === 0 || a >= 224) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    return true;
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    if (lower === "::1" || lower === "::") return false;
    if (lower.startsWith("fe8") || lower.startsWith("fe9") || lower.startsWith("fea") || lower.startsWith("feb")) return false;
    if (lower.startsWith("fc") || lower.startsWith("fd")) return false;
    return true;
  }
  return false;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

function num(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) return Number(value);
  return undefined;
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
}

export function parseIpWho(ip: string, body: unknown): IpGeo | null {
  const data = record(body);
  if (!data || data.success === false) return null;
  const connection = record(data.connection);
  const flag = record(data.flag);
  const geo: IpGeo = { ip, source: "ipwho.is" };
  const set = <K extends keyof IpGeo>(key: K, value: IpGeo[K] | undefined) => {
    if (value !== undefined) geo[key] = value;
  };
  set("country", text(data.country));
  set("countryCode", text(data.country_code));
  set("flag", text(flag?.emoji));
  set("region", text(data.region));
  set("city", text(data.city));
  set("isp", text(connection?.isp));
  set("org", text(connection?.org));
  set("asn", num(connection?.asn));
  set("domain", text(connection?.domain));
  set("timezone", text(record(data.timezone)?.id));
  set("latitude", num(data.latitude));
  set("longitude", num(data.longitude));
  return geo.country || geo.isp || geo.org ? geo : null;
}

async function fetchGeo(ip: string): Promise<IpGeo | null> {
  try {
    const response = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return parseIpWho(ip, await response.json());
  } catch {
    return null;
  }
}

/** Set `IP_GEO_LOOKUP=off` to never contact the third-party lookup service. */
export function geoLookupEnabled(env: Record<string, string | undefined> = process.env): boolean {
  const value = env.IP_GEO_LOOKUP?.trim().toLowerCase();
  return value !== "off" && value !== "false" && value !== "0";
}

export async function lookupIp(ip: string | undefined): Promise<IpGeo | null> {
  if (!ip || !geoLookupEnabled() || !isPublicIp(ip)) return null;
  const hit = cache.get(ip);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.value;
  const pending = inflight.get(ip);
  if (pending) return pending;
  const task = fetchGeo(ip)
    .then((value) => {
      cache.set(ip, { at: Date.now(), ttl: value ? OK_TTL_MS : FAIL_TTL_MS, value });
      if (cache.size > 100) cache.delete(cache.keys().next().value as string);
      return value;
    })
    .finally(() => inflight.delete(ip));
  inflight.set(ip, task);
  return task;
}
