"use client";

import { useMonitor, useStats, useVpsInfo } from "@/hooks/use-virtualizor";
import { safePercent } from "@/lib/utils";

/**
 * Current CPU / memory / disk usage with a consistent fallback chain:
 * the dedicated stats endpoints, then the live monitor sample, then a value
 * derived from usage and the provisioned size. Pages share these queries, so
 * using the hook costs no extra requests.
 */
export function useResourceUsage(vpsId: string | null) {
  const stats = useStats(vpsId);
  const monitor = useMonitor(vpsId);
  const info = useVpsInfo(vpsId);

  const cpu = stats.data?.cpu?.percent ?? stats.data?.cpu?.usage.percent ?? monitor.data?.cpuPercent;

  const ramUsedMb = stats.data?.ram?.used ?? monitor.data?.ramMb;
  const ram =
    stats.data?.ram?.percent ??
    stats.data?.ram?.usage.percent ??
    monitor.data?.ramPercent ??
    safePercent(ramUsedMb, info.data?.ramMb);

  const diskMb = monitor.data?.diskMb;
  const disk =
    stats.data?.disk?.percent ??
    stats.data?.disk?.usage.percent ??
    monitor.data?.diskPercent ??
    safePercent(diskMb, info.data?.diskGb !== undefined ? info.data.diskGb * 1024 : undefined);

  return { stats, monitor, info, cpu, ram, ramUsedMb, disk };
}
