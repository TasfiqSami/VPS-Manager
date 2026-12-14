import { Activity, Gauge, Lock, TerminalSquare } from "lucide-react";

import { OrbitMark } from "./orbit-mark";

const FEATURES = [
  { icon: Activity, title: "Live telemetry", text: "CPU, memory, disk and bandwidth, refreshed in real time." },
  { icon: TerminalSquare, title: "Power & console", text: "Start, stop and reach your server in a couple of clicks." },
  { icon: Gauge, title: "Fast by design", text: "Cached upstream reads keep the panel quick under load." },
  { icon: Lock, title: "Credentials stay server-side", text: "Your panel keys never reach the browser." },
] as const;

/** Left-hand showcase on large screens. All copy is static: nothing here pretends to be live data. */
export function LoginBrand() {
  return (
    <div className="hidden flex-col justify-center gap-10 lg:flex">
      <div className="animate-rise-in">
        <OrbitMark />
      </div>

      <div className="space-y-4">
        <p className="animate-rise-in text-2xs font-semibold uppercase tracking-[0.28em] text-primary [animation-delay:80ms]">
          Vantage · Orbit console
        </p>
        <h2 className="animate-rise-in text-4xl font-semibold leading-[1.1] tracking-tight text-content [animation-delay:160ms] xl:text-5xl">
          Command your server
          <br />
          from <span className="login-gradient-text">one refined console</span>.
        </h2>
        <p className="max-w-md animate-rise-in text-sm leading-relaxed text-content-muted [animation-delay:240ms]">
          A fast, secure control panel for your Virtualizor VPS. Monitor, manage and operate everything from one place.
        </p>
      </div>

      <ul className="grid max-w-xl gap-3 sm:grid-cols-2">
        {FEATURES.map((feature, index) => (
          <li
            key={feature.title}
            className="group animate-rise-in rounded-card border border-border/70 bg-surface/50 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-surface/80"
            style={{ animationDelay: `${340 + index * 90}ms` }}
          >
            <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-control bg-primary-soft text-primary transition-transform duration-300 group-hover:scale-110">
              <feature.icon className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold text-content">{feature.title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-content-subtle">{feature.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
