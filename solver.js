// Fits score = a*x^2 + b*x + c[round], x = ln(sens).
// The per-round constant keeps warm-up and fatigue from being mistaken for a sens effect.
function fitPeak(samples) {
  const rounds = new Map();
  for (const s of samples) {
    const x = Math.log(s.sens);
    if (!rounds.has(s.round)) rounds.set(s.round, []);
    rounds.get(s.round).push([x, x * x, s.score]);
  }

  let s11 = 0, s12 = 0, s22 = 0, s1y = 0, s2y = 0;
  for (const rows of rounds.values()) {
    const mean = [0, 1, 2].map(i => rows.reduce((sum, r) => sum + r[i], 0) / rows.length);
    for (const row of rows) {
      const [x, x2, y] = row.map((v, i) => v - mean[i]);
      s11 += x * x;
      s12 += x * x2;
      s22 += x2 * x2;
      s1y += x * y;
      s2y += x2 * y;
    }
  }
  const det = s11 * s22 - s12 * s12;
  const b = (s1y * s22 - s2y * s12) / det;
  const a = (s2y * s11 - s1y * s12) / det;

  const xs = samples.map(s => Math.log(s.sens));
  const lo = Math.min(...xs), hi = Math.max(...xs);
  // Never extrapolate past what was actually played.
  if (a < 0) return Math.exp(Math.min(hi, Math.max(lo, -b / (2 * a))));
  return Math.exp(a * hi * hi + b * hi > a * lo * lo + b * lo ? hi : lo);
}

// 80% bootstrap interval. Whole blocks are resampled within each round: shots in a block
// share the same focus and luck, so treating them as independent makes the interval far too narrow.
function interval(samples, iterations = 300, random = Math.random) {
  const rounds = new Map();
  for (const s of samples) {
    if (!rounds.has(s.round)) rounds.set(s.round, new Map());
    const blocks = rounds.get(s.round);
    if (!blocks.has(s.sens)) blocks.set(s.sens, []);
    blocks.get(s.sens).push(s);
  }
  const peaks = [];
  for (let i = 0; i < iterations; i++) {
    const resampled = [];
    for (const map of rounds.values()) {
      const blocks = [...map.values()];
      for (let j = 0; j < blocks.length; j++) {
        resampled.push(...blocks[Math.floor(random() * blocks.length)]);
      }
    }
    peaks.push(fitPeak(resampled));
  }
  peaks.sort((p, q) => p - q);
  return [peaks[Math.floor(iterations * 0.1)], peaks[Math.floor(iterations * 0.9)]];
}

// Sens values to try in a round: evenly spaced on a log scale, narrowing every round.
function candidates(center, round, count = 5) {
  const spread = Math.log([1.6, 1.45, 1.35, 1.28][round] || 1.22);
  return Array.from({ length: count }, (_, i) =>
    center * Math.exp(spread * ((2 * i) / (count - 1) - 1)));
}

if (typeof module !== 'undefined') module.exports = { fitPeak, interval, candidates };
