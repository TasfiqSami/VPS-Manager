export interface Shard {
  /** Bounding box of the triangle, in px. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** `clip-path: polygon(...)` relative to the bounding box. */
  clip: string;
  /** Centre of the triangle, in px. */
  cx: number;
  cy: number;
}

/** Small deterministic PRNG so shard layouts are reproducible (and testable). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Break a width x height rectangle into jittered triangles (two per grid cell) that tile it
 * exactly, like a cracked pane of glass.
 */
export function buildShards(width: number, height: number, cols = 6, rows = 4, seed = 7): Shard[] {
  const rand = mulberry32(seed);
  const cellW = width / cols;
  const cellH = height / rows;
  const points: Array<Array<{ x: number; y: number }>> = [];
  for (let r = 0; r <= rows; r += 1) {
    const line: Array<{ x: number; y: number }> = [];
    for (let c = 0; c <= cols; c += 1) {
      const edgeX = c === 0 || c === cols;
      const edgeY = r === 0 || r === rows;
      line.push({
        x: c * cellW + (edgeX ? 0 : (rand() - 0.5) * cellW * 0.7),
        y: r * cellH + (edgeY ? 0 : (rand() - 0.5) * cellH * 0.7),
      });
    }
    points.push(line);
  }

  const shards: Shard[] = [];
  const add = (a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }) => {
    const minX = Math.min(a.x, b.x, c.x);
    const minY = Math.min(a.y, b.y, c.y);
    const maxX = Math.max(a.x, b.x, c.x);
    const maxY = Math.max(a.y, b.y, c.y);
    const rel = (p: { x: number; y: number }) => `${(p.x - minX).toFixed(1)}px ${(p.y - minY).toFixed(1)}px`;
    shards.push({
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      clip: `polygon(${rel(a)}, ${rel(b)}, ${rel(c)})`,
      cx: (a.x + b.x + c.x) / 3,
      cy: (a.y + b.y + c.y) / 3,
    });
  };

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const tl = points[r]?.[c];
      const tr = points[r]?.[c + 1];
      const bl = points[r + 1]?.[c];
      const br = points[r + 1]?.[c + 1];
      if (!tl || !tr || !bl || !br) continue;
      // Alternate the diagonal so the pattern does not look like a grid.
      if ((r + c) % 2 === 0) {
        add(tl, tr, br);
        add(tl, br, bl);
      } else {
        add(tl, tr, bl);
        add(tr, br, bl);
      }
    }
  }
  return shards;
}
