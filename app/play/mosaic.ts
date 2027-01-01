type Size = { width: number; height: number };
type Tile = Size & { left: number; top: number };

export function mosaic(photos: readonly Size[], width: number, limit: number, gap: number) {
  const tiles: Tile[] = [];
  if (!photos.length || width <= 0) return { height: 0, tiles };

  const ratios = photos.map(photo => photo.height / photo.width);
  const sums = [0];
  for (const ratio of ratios) sums.push(sums[sums.length - 1] + ratio);

  // Keep contiguous groups so visual, keyboard and lightbox order agree.
  const columns = Math.min(limit, photos.length);
  const available = width - gap * (columns - 1);
  const target = available / columns;
  const cuts = [0];
  let best: number[] = [];
  let score = Infinity;
  let height = 0;

  function partition(remaining: number, slope: number, offset: number) {
    const start = cuts[cuts.length - 1];
    const first = remaining === 1 ? photos.length : start + 1;
    for (let end = first; end <= photos.length - remaining + 1; end++) {
      // Column width = (shared height - internal gutters) / sum of h/w.
      const factor = 1 / (sums[end] - sums[start]);
      const nextSlope = slope + factor;
      const nextOffset = offset + (end - start - 1) * gap * factor;
      cuts.push(end);
      if (remaining > 1) {
        partition(remaining - 1, nextSlope, nextOffset);
      } else {
        const h = (available + nextOffset) / nextSlope;
        let cost = 0;
        for (let i = 1; i <= columns; i++) {
          const a = cuts[i - 1], b = cuts[i];
          const w = (h - (b - a - 1) * gap) / (sums[b] - sums[a]);
          cost += w > 0 ? Math.log(w / target) ** 2 : Infinity;
        }
        if (cost < score) {
          score = cost;
          best = cuts.slice();
          height = h;
        }
      }
      cuts.pop();
    }
  }
  partition(columns, 0, 0);

  let left = 0;
  for (let i = 1; i <= columns; i++) {
    const start = best[i - 1], end = best[i];
    const w = (height - (end - start - 1) * gap) / (sums[end] - sums[start]);
    let top = 0;
    for (let j = start; j < end; j++) {
      const h = ratios[j] * w;
      tiles.push({ left, top, width: w, height: h });
      top += h + gap;
    }
    left += w + gap;
  }
  return { height, tiles };
}
