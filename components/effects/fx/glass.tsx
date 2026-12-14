"use client";

import { useEffect, useState } from "react";

import type { FxProps } from "../effects-provider";

/**
 * Liquid glass: the top bar and sidebar bend whatever scrolls beneath them. The bending is an
 * SVG displacement map used as a backdrop filter, which only Chromium supports; other
 * browsers (and still-image devices) get the same glass without the refraction.
 */
export default function Glass({ still }: FxProps) {
  const [refract, setRefract] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const supported =
      !still && typeof CSS !== "undefined" && CSS.supports("backdrop-filter", "url(#fx-liquid) blur(1px)") && /Chrome\//.test(navigator.userAgent);
    setRefract(supported);
    root.dataset.glass = supported ? "refract" : "frost";
    return () => {
      delete root.dataset.glass;
    };
  }, [still]);

  return refract ? (
    <svg aria-hidden width="0" height="0" className="pointer-events-none fixed">
      <filter id="fx-liquid" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="4" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="38" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  ) : null;
}
