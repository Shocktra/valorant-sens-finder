const assert = require('assert');
const { fitPeak, interval, candidates } = require('./solver');

// Seeded so the test is repeatable.
let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const gauss = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());

// Noise-free parabola: the peak must be recovered exactly.
const exact = candidates(0.4, 0).map(sens => ({
  round: 0, sens, score: 5 - 3 * Math.log(sens / 0.327281) ** 2,
}));
assert(Math.abs(fitPeak(exact) - 0.327281) < 1e-6);

// Simulated noisy players, starting away from their true optimum.
function session(truth, start) {
  const samples = [];
  let center = start;
  for (let round = 0; round < 5; round++) {
    for (const sens of candidates(center, round)) {
      for (let i = 0; i < 12; i++) {
        const score = 5 - 4 * Math.log(sens / truth) ** 2 + round * 0.2 + 0.5 * gauss();
        samples.push({ round, sens, score });
      }
    }
    center = fitPeak(samples);
  }
  return { peak: center, samples };
}

const errors = [];
for (let i = 0; i < 100; i++) errors.push(Math.abs(session(0.327281, 0.5).peak / 0.327281 - 1));
errors.sort((a, b) => a - b);
console.log(`median error ${(errors[50] * 100).toFixed(1)}%, 90th percentile ${(errors[90] * 100).toFixed(1)}%`);
assert(errors[50] < 0.08);

const { peak, samples } = session(0.327281, 0.5);
const [lo, hi] = interval(samples, 300, random);
assert(lo <= peak * 1.02 && hi >= peak * 0.98 && lo < hi);

console.log('ok');
