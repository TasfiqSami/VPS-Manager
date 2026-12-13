"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Surfaces in the browser console and Vercel logs; never shown to the user verbatim.
    console.error("ui.render_error", error.digest ?? "no-digest");
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-danger">Something broke</p>
      <h1 className="text-2xl font-semibold text-content">This page hit an error</h1>
      <p className="max-w-md text-sm text-content-subtle">
        Your server is unaffected. Try again, and if it keeps happening, reload or go back to the dashboard.
        {error.digest ? ` Reference: ${error.digest}.` : ""}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-9 items-center rounded-control bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-9 items-center rounded-control border border-border px-4 text-sm font-medium text-content transition-colors hover:bg-surface-muted"
        >
          Dashboard
        </Link>
      </div>
    </main>
  );
}
