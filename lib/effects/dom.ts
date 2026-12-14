/** Read a theme colour token (`--aurora-1`, `--primary`...) as a usable CSS colour. */
export function themeColor(token: string, alpha = 1): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(`--${token}`).trim();
  if (!raw) return `rgba(139, 92, 246, ${alpha})`;
  return `hsl(${raw} / ${alpha})`;
}

/** 0..1 scroll progress of the page. */
export function scrollProgress(): number {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  if (max <= 0) return 0;
  return Math.min(1, Math.max(0, window.scrollY / max));
}

/** True when the wheel target sits inside an inner scroller that should keep native scrolling. */
export function insideInnerScroller(target: EventTarget | null): boolean {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = getComputedStyle(el);
    const scrollable = /(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1;
    if (scrollable) return true;
    el = el.parentElement;
  }
  return false;
}

export function isEditable(target: EventTarget | null): boolean {
  const el = target instanceof HTMLElement ? target : null;
  if (!el) return false;
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
}
