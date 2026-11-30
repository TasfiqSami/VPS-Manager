"use client";

import dynamic from "next/dynamic";

// The palette (and cmdk with it) is only needed after hydration, so keep it out of the initial bundle.
const CommandPalette = dynamic(() => import("./command-palette").then((module) => module.CommandPalette), {
  ssr: false,
});

export function LazyCommandPalette() {
  return <CommandPalette />;
}
