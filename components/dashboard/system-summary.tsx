"use client";

import { Server } from "lucide-react";

import { KeyValueSection } from "@/components/ui/key-value";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useBackups, useVpsGeo } from "@/hooks/use-virtualizor";
import { isForbiddenError } from "@/lib/api-client";
import { formatDateTime, formatMb } from "@/lib/utils";
import type { VpsInfo } from "@/lib/virtualizor/types";

function Field({ label, value }: { label: string; value: string | undefined }) {
  if (value === undefined || value === "") return null;
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-xs text-content-subtle">{label}</span>
      <span className="min-w-0 truncate text-right text-sm font-medium text-content">{value}</span>
    </div>
  );
}

export function SystemSummary({ vps, vpsId }: { vps: VpsInfo | undefined; vpsId: string }) {
  const backups = useBackups(vpsId);
  const geoQuery = useVpsGeo(vpsId);
  const lastBackup = backups.data?.[0];
  const backupsDisabled = backups.isError && isForbiddenError(backups.error);

  if (!vps) {
    return (
      <Panel>
        <PanelHeader title="System & infrastructure" icon={<Server className="h-4 w-4" />} />
        <PanelBody>
          <Skeleton className="h-32 w-full" />
        </PanelBody>
      </Panel>
    );
  }

  const geo = geoQuery.data?.geo ?? undefined;
  const place = [geo?.city, geo?.region, geo?.country].filter(Boolean).join(", ");
  const cores =
    vps.cpuCores !== undefined ? `${vps.cpuCores}${vps.cpuLimit !== undefined ? ` · ${vps.cpuLimit}% cap` : ""}` : undefined;

  return (
    <Panel>
      <PanelHeader
        title="System & infrastructure"
        description="Identity and placement reported by the panel, plus location data from the IP"
        icon={<Server className="h-4 w-4" />}
      />
      <PanelBody className="space-y-5">
        <KeyValueSection title="Operating system" columns={2}>
          <Field label="OS" value={vps.os} />
          <Field label="Version" value={vps.osVersion} />
          <Field label="Architecture" value={vps.architecture} />
          <Field label="Virtualization" value={vps.virtualization} />
        </KeyValueSection>

        <KeyValueSection title="Placement" columns={2}>
          <Field label="Hostname" value={vps.hostname} />
          <Field label="Primary IP" value={vps.ips[0] ?? vps.ipv6[0]} />
          <Field label="Location" value={place || vps.location} />
          <Field label="Datacenter / ISP" value={geo?.isp ?? geo?.org} />
          <Field label="Network (ASN)" value={geo?.asn !== undefined ? `AS${geo.asn}` : undefined} />
          <Field label="Timezone" value={geo?.timezone} />
        </KeyValueSection>

        <KeyValueSection title="Resources" columns={2}>
          <Field label="vCPU" value={cores} />
          <Field label="Memory" value={vps.ramMb !== undefined ? formatMb(vps.ramMb, 0) : undefined} />
          <Field label="Disk" value={vps.diskGb !== undefined ? `${vps.diskGb} GB` : undefined} />
          <Field label="Swap" value={vps.swapMb !== undefined ? formatMb(vps.swapMb, 0) : undefined} />
          <Field label="Burst memory" value={vps.burstMb !== undefined ? formatMb(vps.burstMb, 0) : undefined} />
          <Field label="Bandwidth" value={vps.bandwidthGb !== undefined ? `${vps.bandwidthGb} GB` : undefined} />
          <Field label="Network speed" value={vps.networkSpeedMbps !== undefined ? `${vps.networkSpeedMbps} Mbps` : undefined} />
          <Field label="I/O priority" value={vps.io !== undefined ? String(vps.io) : undefined} />
        </KeyValueSection>

        <KeyValueSection title="Lifecycle" columns={2}>
          <Field label="Created" value={vps.createdAt ? formatDateTime(vps.createdAt) : undefined} />
          <Field
            label="Last backup"
            value={backupsDisabled ? "Not enabled for this VPS" : lastBackup?.createdAt ? formatDateTime(lastBackup.createdAt) : undefined}
          />
          <Field
            label="Restore points"
            value={backupsDisabled ? "Not enabled for this VPS" : backups.data ? String(backups.data.length) : undefined}
          />
        </KeyValueSection>
      </PanelBody>
    </Panel>
  );
}
