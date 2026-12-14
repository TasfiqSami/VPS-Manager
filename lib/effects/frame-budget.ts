/**
 * Rolling frame-time watchdog. 60 fps means ~16.7 ms per frame; a frame over `slowMs` counts as
 * dropped. When too many of the recent frames were dropped the effect should fall back to a
 * still image instead of stuttering.
 */
export class FrameBudget {
  private readonly window: boolean[] = [];
  private seen = 0;

  constructor(
    private readonly slowMs = 20,
    private readonly windowSize = 120,
    private readonly maxSlowRatio = 0.4,
    private readonly warmupFrames = 30,
  ) {}

  /** Record one frame; returns true once the recent frames are too slow to keep animating. */
  push(deltaMs: number): boolean {
    // A long gap means the tab was hidden or the main thread was busy elsewhere, not that
    // the effect itself is slow.
    if (deltaMs > 250) return false;
    this.seen += 1;
    if (this.seen <= this.warmupFrames) return false;
    this.window.push(deltaMs > this.slowMs);
    if (this.window.length > this.windowSize) this.window.shift();
    if (this.window.length < this.windowSize) return false;
    const slow = this.window.reduce((count, isSlow) => count + (isSlow ? 1 : 0), 0);
    return slow / this.window.length > this.maxSlowRatio;
  }

  reset(): void {
    this.window.length = 0;
    this.seen = 0;
  }
}
