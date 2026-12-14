"use client";

import type { ReactNode } from "react";

import { useEffects } from "./effects-provider";

/**
 * Headline text whose letters can turn to follow the cursor (Follow text effect). Plain
 * strings are split into letters only while that effect is active and animated; screen
 * readers always get the whole string.
 */
export function FollowHeading({ children }: { children: ReactNode }) {
  const { effect, still } = useEffects();
  if (typeof children !== "string" || effect !== "follow" || still) return <>{children}</>;
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {Array.from(children).map((char, i) =>
          char === " " ? (
            " "
          ) : (
            <span key={i} data-follow-letter className="inline-block origin-center will-change-transform">
              {char}
            </span>
          ),
        )}
      </span>
    </>
  );
}
