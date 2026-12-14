import { Lock } from "lucide-react";
import { Suspense } from "react";

import { LoginBackdrop } from "@/components/auth/login-backdrop";
import { LoginBrand } from "@/components/auth/login-brand";
import { LoginForm } from "@/components/auth/login-form";
import { OrbitMark } from "@/components/auth/orbit-mark";
import { SpotlightCard } from "@/components/auth/spotlight-card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="relative min-h-dvh overflow-hidden">
      <LoginBackdrop />

      <div className="mx-auto grid min-h-dvh w-full max-w-7xl items-center gap-12 px-5 py-10 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:px-12">
        <LoginBrand />

        <div className="mx-auto w-full max-w-md">
          <div className="mb-7 flex flex-col items-center gap-3 text-center animate-rise-in lg:hidden">
            <OrbitMark size={120} />
            <p className="text-2xs font-semibold uppercase tracking-[0.28em] text-primary">Vantage · Orbit console</p>
          </div>

          <SpotlightCard className="animate-rise-in rounded-surface p-6 sm:p-8 [animation-delay:120ms]">
            <div className="mb-6 space-y-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-content">Welcome back</h1>
              <p className="text-sm text-content-muted">Sign in to operate your Virtualizor server.</p>
            </div>

            <Suspense fallback={<Skeleton className="h-28 w-full" />}>
              <LoginForm />
            </Suspense>

            <div className="mt-6 flex items-start gap-2 border-t border-border/70 pt-4 text-2xs leading-relaxed text-content-subtle">
              <Lock className="mt-0.5 h-3 w-3 shrink-0 text-success" />
              <p>Your Virtualizor credentials stay on the server and are never sent to this browser.</p>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </main>
  );
}
