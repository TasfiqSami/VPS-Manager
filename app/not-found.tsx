import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-primary">404</p>
      <h1 className="text-2xl font-semibold text-content">Page not found</h1>
      <p className="max-w-md text-sm text-content-subtle">
        That page doesn&apos;t exist or has moved. Head back to the dashboard and pick it from the menu.
      </p>
      <Link
        href="/"
        className="inline-flex h-9 items-center rounded-control bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
