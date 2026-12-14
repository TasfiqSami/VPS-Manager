/**
 * Decorative, purely visual background for the sign-in screen: drifting aurora light,
 * a fading grid, a slow scan line and floating particles. Server-renderable and static
 * (no randomness at render time, so there is no hydration mismatch).
 */

interface Particle {
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
}

// Deterministic pseudo-random spread so server and client markup always agree.
const PARTICLES: Particle[] = Array.from({ length: 26 }, (_, index) => {
  const a = (index * 53 + 17) % 100;
  const b = (index * 31 + 7) % 100;
  return {
    left: `${a}%`,
    top: `${b}%`,
    size: 2 + ((index * 7) % 3),
    delay: `${-((index * 1.3) % 8).toFixed(1)}s`,
    duration: `${6 + ((index * 5) % 7)}s`,
  };
});

export function LoginBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute left-1/2 top-[-28%] h-[560px] w-[760px] rounded-full bg-primary/25 blur-3xl animate-aurora-a" />
      <div className="absolute bottom-[-24%] right-[-6%] h-[480px] w-[560px] rounded-full bg-accent/20 blur-3xl animate-aurora-b" />
      <div className="absolute bottom-[8%] left-[-8%] h-[420px] w-[480px] rounded-full bg-[hsl(var(--aurora-3)/0.16)] blur-3xl animate-aurora-c" />

      <div className="orbit-grid absolute inset-0 opacity-50" />

      <div className="absolute inset-x-0 top-0 h-40 opacity-[0.07]">
        <div className="h-24 w-full bg-gradient-to-b from-transparent via-[hsl(var(--aurora-2))] to-transparent animate-scan" />
      </div>

      {PARTICLES.map((particle, index) => (
        <span
          key={index}
          className="absolute rounded-full bg-[hsl(var(--aurora-2))] shadow-[0_0_10px_hsl(var(--aurora-2)/0.9)] animate-twinkle"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,hsl(var(--canvas)/0.85)_100%)]" />
    </div>
  );
}
