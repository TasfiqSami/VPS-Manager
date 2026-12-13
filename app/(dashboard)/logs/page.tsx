"use client";

import { VpsGate } from "@/components/dashboard/vps-gate";
import { LogViewer, type LogEntry, type LogLevel } from "@/components/ui/log-viewer";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuditLog, useTasks } from "@/hooks/use-virtualizor";
import type { AuditRecordInfo, TaskInfo } from "@/lib/virtualizor/types";

function auditLevel(record: AuditRecordInfo): LogLevel {
  if (record.success) return "info";
  return record.status >= 500 ? "error" : "warning";
}

function auditEntries(records: AuditRecordInfo[] | undefined): LogEntry[] {
  return (records ?? []).map((record) => {
    const entry: LogEntry = {
      id: record.id,
      timestamp: record.timestamp,
      level: auditLevel(record),
      message: `${record.method} ${record.path}`,
      source: record.resource,
      actor: record.actor,
      ip: record.ip,
      status: String(record.status),
      details: [`request ${record.requestId}`, `${record.durationMs} ms`, record.code].filter(Boolean).join(" · "),
    };
    if (record.target) entry.target = record.target;
    return entry;
  });
}

function taskEntries(tasks: TaskInfo[] | undefined): LogEntry[] {
  return (tasks ?? [])
    .map((task) => {
      const entry: LogEntry = {
        id: task.id,
        timestamp: task.createdAt ?? new Date().toISOString(),
        level: task.status === "failed" ? "error" : "info",
        message: `${task.action ?? `Task ${task.id}`}${task.progress !== undefined ? ` · ${Math.round(task.progress)}%` : ""}`,
        source: "panel task",
        status: task.statusLabel,
      };
      if (task.message) entry.details = task.message;
      return entry;
    })
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

function ActivityLog() {
  const audit = useAuditLog();
  return (
    <Panel>
      <LogViewer
        entries={audit.data ? auditEntries(audit.data.records) : undefined}
        loading={audit.isLoading}
        error={audit.isError ? audit.error : undefined}
        onRetry={() => audit.refetch()}
        emptyTitle="No activity recorded yet"
        emptyDescription="Sign-ins and actions taken through this console appear here. Records are kept in memory and reset when the server restarts."
        exportFilename="vantage-activity"
      />
    </Panel>
  );
}

function PanelTasksLog({ vpsId }: { vpsId: string }) {
  const tasks = useTasks(vpsId, 15_000);
  return (
    <Panel>
      <LogViewer
        entries={tasks.data ? taskEntries(tasks.data) : undefined}
        loading={tasks.isLoading}
        error={tasks.isError ? tasks.error : undefined}
        onRetry={() => tasks.refetch()}
        emptyTitle="No panel tasks"
        emptyDescription="Power, backup and other operations run by the panel for this VPS are listed here."
        exportFilename="vantage-panel-tasks"
      />
    </Panel>
  );
}

export default function LogsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insight"
        title="Logs"
        description="What happened in this console, and what the panel has run for your VPS."
      />
      <Tabs defaultValue="activity">
        <TabsList>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="tasks">Panel tasks</TabsTrigger>
        </TabsList>
        <TabsContent value="activity">
          <ActivityLog />
        </TabsContent>
        <TabsContent value="tasks">
          <VpsGate>{(vpsId) => <PanelTasksLog vpsId={vpsId} />}</VpsGate>
        </TabsContent>
      </Tabs>
    </div>
  );
}
