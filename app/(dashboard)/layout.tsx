import { AppShell } from "@/components/shell/app-shell";
import { LazyCommandPalette } from "@/components/shell/command-palette-lazy";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      {children}
      <LazyCommandPalette />
    </AppShell>
  );
}
