export const EFFECT_IDS = [
  "off",
  "shatter",
  "silk",
  "flashlight",
  "pour",
  "ripple",
  "trail",
  "sunset",
  "follow",
  "book",
  "glass",
] as const;

export type EffectId = (typeof EFFECT_IDS)[number];

export interface EffectMeta {
  id: EffectId;
  label: string;
  blurb: string;
}

export const EFFECTS: readonly EffectMeta[] = [
  { id: "off", label: "No effect", blurb: "Plain, fastest interface." },
  { id: "shatter", label: "Glass shatter", blurb: "Opening a page shatters a glass pane to reveal the next one." },
  { id: "silk", label: "Silk page", blurb: "A silk cloth hangs across the top and your cursor pulls it." },
  { id: "flashlight", label: "Flashlight", blurb: "The page is pitch black and your cursor is the light." },
  { id: "pour", label: "Pour scroll", blurb: "Scrolling fills the page with liquid, waves and all." },
  { id: "ripple", label: "Pond ripple", blurb: "The page ripples like water under your cursor." },
  { id: "trail", label: "Photo trail", blurb: "Photos drop along your cursor's path, then fade." },
  { id: "sunset", label: "Sunset scroll", blurb: "Scrolling sets the sun and the page turns to night." },
  { id: "follow", label: "Follow text", blurb: "Each headline letter turns to follow your cursor." },
  { id: "book", label: "Book flip", blurb: "Each scroll turns the page like a book." },
  { id: "glass", label: "Liquid glass", blurb: "Menus are glass that bends what scrolls under them." },
];

export const DEFAULT_EFFECT: EffectId = "ripple";

export function parseEffect(value: unknown): EffectId | undefined {
  return typeof value === "string" && (EFFECT_IDS as readonly string[]).includes(value) ? (value as EffectId) : undefined;
}
