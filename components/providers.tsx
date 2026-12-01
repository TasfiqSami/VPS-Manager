"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState, type ReactNode } from "react";

import { VpsProvider } from "@/hooks/use-vps";
import { isPermanentApiError } from "@/lib/api-client";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // One retry for transient failures; never retry errors that cannot succeed (e.g. feature not allowed).
            retry: (failureCount, error) => failureCount < 1 && !isPermanentApiError(error),
            staleTime: 15_000,
            refetchOnWindowFocus: false,
            gcTime: 5 * 60_000,
          },
          mutations: { retry: 0 },
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <VpsProvider>{children}</VpsProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
