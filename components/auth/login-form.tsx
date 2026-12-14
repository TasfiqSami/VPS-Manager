"use client";

import { ArrowRight, Check, Eye, EyeOff, KeyRound, Loader2, ShieldAlert, TriangleAlert } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin, useSession } from "@/hooks/use-session";
import { safeNextPath } from "@/lib/safe-redirect";
import { cn } from "@/lib/utils";

/** How long the success state is shown before navigating, so the confirmation is actually seen. */
const SUCCESS_HOLD_MS = 650;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const session = useSession();
  const login = useLogin();
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [errorKey, setErrorKey] = useState(0);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const nextPath = searchParams.get("next");
  const redirectTo = safeNextPath(nextPath);
  const mode = session.data?.mode;

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!password || login.isPending || done) return;
    login.mutate(password, {
      onSuccess: () => {
        setDone(true);
        timer.current = setTimeout(() => router.replace(redirectTo), SUCCESS_HOLD_MS);
      },
      onError: () => {
        // Re-key the field wrapper so the shake animation replays on every failed attempt.
        setErrorKey((key) => key + 1);
        inputRef.current?.focus();
        inputRef.current?.select();
      },
    });
  }

  function trackCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  if (mode === "blocked") {
    return (
      <div className="flex items-start gap-3 rounded-card border border-warning/30 bg-warning-soft px-4 py-3 text-warning">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="space-y-1 text-sm">
          <p className="font-semibold">Authentication is not configured</p>
          <p className="text-xs text-content-muted">
            {session.data?.reason ?? "Set DASHBOARD_PASSWORD and AUTH_SECRET in the server environment, then reload."}
          </p>
        </div>
      </div>
    );
  }

  if (mode === "dev-open") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-content-muted">
          Dashboard authentication is disabled for local development. You can continue directly.
        </p>
        <Button variant="primary" className="w-full" onClick={() => router.replace(redirectTo)}>
          Continue
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  const failed = login.isError && !login.isPending;

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="password">Dashboard password</Label>
        <div key={errorKey} className={cn("relative", failed && "animate-shake")}>
          <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-disabled" />
          <Input
            ref={inputRef}
            id="password"
            name="password"
            type={reveal ? "text" : "password"}
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onKeyDown={trackCapsLock}
            onKeyUp={trackCapsLock}
            onBlur={() => setCapsLock(false)}
            placeholder="Enter your dashboard password"
            aria-invalid={failed || undefined}
            aria-describedby={failed ? "login-error" : capsLock ? "login-caps" : undefined}
            disabled={done}
            className={cn("h-11 pl-9 pr-11", failed && "border-danger/60 focus-visible:ring-danger/40")}
          />
          <button
            type="button"
            onClick={() => setReveal((current) => !current)}
            aria-label={reveal ? "Hide password" : "Show password"}
            aria-pressed={reveal}
            disabled={done}
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-control text-content-subtle transition-colors hover:bg-surface-muted hover:text-content"
          >
            {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {failed ? (
          <p id="login-error" role="alert" className="flex items-center gap-1.5 text-xs text-danger animate-slide-down">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            {login.error instanceof Error ? login.error.message : "Unable to sign in."}
          </p>
        ) : capsLock ? (
          <p id="login-caps" className="flex items-center gap-1.5 text-xs text-warning animate-slide-down">
            <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
            Caps Lock is on.
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={login.isPending || done || !password}
        className={cn(
          "login-cta group flex h-11 w-full items-center justify-center gap-2 rounded-control text-sm font-semibold text-primary-foreground shadow-e2",
          "disabled:cursor-not-allowed disabled:opacity-60",
          done && "!bg-none !bg-success",
        )}
      >
        {done ? (
          <>
            <Check className="h-4 w-4 animate-pop-in" />
            Welcome back
          </>
        ) : login.isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in…
          </>
        ) : (
          <>
            Sign in
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </button>
    </form>
  );
}
