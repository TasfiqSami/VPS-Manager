/** The Vantage mark surrounded by slowly rotating orbit rings with small "satellites". */
export function OrbitMark({ size = 168 }: { size?: number }) {
  const core = Math.round(size * 0.34);
  return (
    <div
      aria-hidden="true"
      className="relative animate-float-y"
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 rounded-full bg-primary/25 blur-2xl animate-glow-pulse" />

      <div className="absolute inset-0 rounded-full border border-dashed border-primary/40 animate-orbit-spin">
        <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_14px_hsl(var(--primary))]" />
      </div>
      <div className="absolute inset-[13%] rounded-full border border-accent/40 animate-orbit-spin-reverse">
        <span className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-accent shadow-[0_0_12px_hsl(var(--accent))]" />
      </div>
      <div className="absolute inset-[26%] rounded-full border border-[hsl(var(--aurora-3)/0.45)] animate-orbit-spin-slow">
        <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-[hsl(var(--aurora-3))] shadow-[0_0_10px_hsl(var(--aurora-3))]" />
      </div>

      <span
        className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[28%] bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-e4"
        style={{ width: core, height: core }}
      >
        <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M4 15.5 12 4l8 11.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7.5 15.5h9" strokeLinecap="round" />
          <circle cx="12" cy="19.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      </span>
    </div>
  );
}
