"use client";

import { Activity, Database, Globe2, MemoryStick } from "lucide-react";

import { MetricCard } from "@/components/ui/metric-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMonitor, useStats, useVpsInfo } from "@/hooks/use-virtualizor";
import { formatGb, formatMb, formatPercent, safePercent } from "@/lib/utils";
import type { MonitorSnapshot, StatsBundle, VpsInfo } from "@/lib/virtualizor/types";

function toneFor(percent: number | undefined): "success" | "warning" | "danger" {
  if (percent === undefined) return "success";
  if (percent >= 90) return "danger";
  if (percent >= 70) return "warning";
  return "success";
}

interface CardLabel {
  value: string;
  unit?: string | undefined;
  hint: string;
  percent?: number | undefined;
}

/**
 * Disk usage. Prefers the dedicated disk endpoint, then falls back to the live
 * monitor sample (with the provisioned size as the limit), and finally to the
 * provisioned size alone so the card never shows nothing when the size is known.
 */
function diskLabel(stats: StatsBundle, monitor: MonitorSnapshot | undefined, vps: VpsInfo | undefined): CardLabel {
  const disk = stats.disk;
  if (disk && (disk.used !== undefined || disk.limit !== undefined)) {
    const unit = disk.unit;
    const fmt = (value: number | undefined) =>
      value === undefined ? "—" : unit === "gb" ? `${value.toFixed(1)} GB` : `${Math.round(value)} MB`;
    return {
      value: fmt(disk.used),
      unit: disk.limit !== undefined ? `of ${fmt(disk.limit)}` : undefined,
      hint:
        disk.inodes?.used !== undefined
          ? `Inodes: ${disk.inodes.used}${disk.inodes.limit !== undefined ? ` / ${disk.inodes.limit}` : ""}`
          : "Filesystem utilisation",
      percent: disk.percent ?? monitor?.diskPercent,
    };
  }

  if (monitor?.diskMb !== undefined) {
    return {
      value: formatMb(monitor.diskMb, 1),
      unit: vps?.diskGb !== undefined ? `of ${formatGb(vps.diskGb, 1)}` : undefined,
      hint: "Live disk usage",
      percent: monitor.diskPercent ?? safePercent(monitor.diskMb, vps?.diskGb !== undefined ? vps.diskGb * 1024 : undefined),
    };
  }

  if (vps?.diskGb !== undefined) {
    return { value: formatGb(vps.diskGb, 1), hint: "Provisioned size (usage not reported)" };
  }

  return { value: "Unavailable", hint: stats.errors.disk ?? "Disk statistics are not exposed by this panel." };
}

export function StatGrid({ vpsId }: { vpsId: string }) {
  const stats = useStats(vpsId);
  const monitorQuery = useMonitor(vpsId);
  const vpsQuery = useVpsInfo(vpsId);

  if (stats.isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 w-full rounded-card" />
        ))}
      </div>
    );
  }

  // If the whole stats request failed, still render the cards (with the
  // monitor/provisioned fallbacks) instead of skeletons that never resolve.
  const failure = stats.isError ? stats.error.message : undefined;
  const data: StatsBundle =
    stats.data ?? { errors: failure ? { cpu: failure, ram: failure, disk: failure, bandwidth: failure } : {} };
  const monitor = monitorQuery.data;
  const vps = vpsQuery.data;

  const cpuPercent = data.cpu?.percent ?? data.cpu?.usage.percent ?? monitor?.cpuPercent;
  const cores = data.cpu?.limit ?? vps?.cpuCores;
  const cpuHint =
    cpuPercent === undefined && data.errors.cpu
      ? data.errors.cpu
      : data.cpu?.used !== undefined && data.cpu?.limit !== undefined
        ? `${data.cpu.used} of ${data.cpu.limit} cores`
        : cores !== undefined
          ? `${cores} vCPU${vps?.cpuLimit !== undefined ? ` · ${vps.cpuLimit}% cap` : ""}`
          : "Processor load";

  const ramUsedMb = data.ram?.used ?? monitor?.ramMb;
  const ramPercent =
    data.ram?.percent ?? data.ram?.usage.percent ?? monitor?.ramPercent ?? safePercent(ramUsedMb, vps?.ramMb);
  const memory: CardLabel =
    ramUsedMb !== undefined
      ? {
          value: formatMb(ramUsedMb, 1),
          hint: ramPercent === undefined ? "Memory utilisation" : `${formatPercent(ramPercent)} of provisioned RAM`,
          percent: ramPercent,
        }
      : vps?.ramMb !== undefined
        ? { value: formatMb(vps.ramMb, 1), hint: "Provisioned RAM (usage not reported)" }
        : { value: "Unavailable", hint: data.errors.ram ?? "Memory utilisation" };

  const disk = diskLabel(data, monitor, vps);

  const bandwidthUsed = data.bandwidth?.usedGb;
  const bandwidthLimit = data.bandwidth?.limitGb ?? vps?.bandwidthGb;
  const bwPercent = data.bandwidth?.percent ?? data.bandwidth?.usage.percent;
  const bandwidth: CardLabel =
    bandwidthUsed !== undefined
      ? {
          value: bandwidthUsed.toFixed(1),
          unit: "GB",
          hint: bandwidthLimit !== undefined ? `of ${bandwidthLimit} GB this cycle` : "Monthly transfer",
          percent: bwPercent ?? safePercent(bandwidthUsed, bandwidthLimit),
        }
      : bandwidthLimit !== undefined
        ? { value: bandwidthLimit.toFixed(1), unit: "GB", hint: "Monthly allowance (usage not reported)" }
        : { value: "Unavailable", hint: data.errors.bandwidth ?? "Monthly transfer" };

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label="CPU"
        value={cpuPercent === undefined ? "Unavailable" : cpuPercent.toFixed(1)}
        unit={cpuPercent === undefined ? undefined : "%"}
        icon={<Activity className="h-4 w-4" />}
        percent={cpuPercent}
        tone={toneFor(cpuPercent)}
        hint={cpuHint}
      />
      <MetricCard
        label="Memory"
        value={memory.value}
        icon={<MemoryStick className="h-4 w-4" />}
        percent={memory.percent}
        tone={toneFor(memory.percent)}
        hint={memory.hint}
      />
      <MetricCard
        label="Disk"
        value={disk.value}
        unit={disk.unit}
        icon={<Database className="h-4 w-4" />}
        percent={disk.percent}
        tone={toneFor(disk.percent)}
        hint={disk.hint}
      />
      <MetricCard
        label="Bandwidth"
        value={bandwidth.value}
        unit={bandwidth.unit}
        icon={<Globe2 className="h-4 w-4" />}
        percent={bandwidth.percent}
        tone={toneFor(bandwidth.percent)}
        hint={bandwidth.hint}
      />
    </div>
  );
}
