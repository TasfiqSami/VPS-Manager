"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState, type ReactNode } from "react";

import { EffectsProvider } from "@/components/effects/effects-provider";
import { VpsProvider } from "@/hooks/use-vps";
import { isSessionExpiredError, isPermanentApiError } from "@/lib/api-client";

let redirectingToLogin = false;

/** A signed-out session during normal use: go back to sign-in once, remembering where the user was. */
function handleSessionExpiry(error: unknown) {
  if (redirectingToLogin || typeof window === "undefined" || !isSessionExpiredError(error)) return;
  if (window.location.pathname.startsWith("/login")) return;
  redirectingToLogin = true;
  const next = encodeURIComponent(window.location.pathname + window.location.search);
  window.location.assign(`/login?next=${next}`);
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: handleSessionExpiry }),
        mutationCache: new MutationCache({ onError: handleSessionExpiry }),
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
        <VpsProvider>
          <EffectsProvider>{children}</EffectsProvider>
        </VpsProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
