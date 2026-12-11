/**
 * Verifies every algorithm:
 *  1. sorts correctly, and
 *  2. its recorded steps, replayed on the original array (exactly what the
 *     frontend does), reproduce the sorted result.
 *
 * Run with: npm test
 */
const { algorithms, runAlgorithm } = require('./algorithms');

function replay(initial, steps) {
  const arr = [...initial];
  for (const s of steps) {
    if (s.t === 's') [arr[s.i], arr[s.j]] = [arr[s.j], arr[s.i]];
    else if (s.t === 'w') arr[s.i] = s.v;
  }
  return arr;
}

const rnd = (n, max = 100) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * max));
const cases = {
  'random 50': rnd(50),
  'random 200': rnd(200, 999),
  sorted: Array.from({ length: 30 }, (_, i) => i + 1),
  reversed: Array.from({ length: 30 }, (_, i) => 30 - i),
  duplicates: [5, 3, 5, 3, 5, 1, 1, 9, 9, 9, 2, 2],
  'all equal': new Array(10).fill(7),
  'two items': [9, 1],
  'one swap away': [1, 2, 4, 3, 5],
};
for (let k = 0; k < 40; k++) cases[`fuzz ${k}`] = rnd(2 + Math.floor(Math.random() * 60), 1 + Math.floor(Math.random() * 120));

let failures = 0;
for (const id of Object.keys(algorithms)) {
  let bad = 0;
  for (const [label, input] of Object.entries(cases)) {
    const expected = [...input].sort((a, b) => a - b);
    const out = runAlgorithm(id, input);
    const replayed = replay(input, out.steps);
    const okSort = JSON.stringify(out.result) === JSON.stringify(expected);
    const okReplay = JSON.stringify(replayed) === JSON.stringify(expected);
    if (!out.correct || !okSort || !okReplay) {
      bad++;
      failures++;
      console.log(`  FAIL ${id} on "${label}" (sorted=${okSort}, replay=${okReplay})`);
    }
  }
  console.log(`${bad === 0 ? 'PASS' : 'FAIL'}  ${id.padEnd(10)} ${Object.keys(cases).length} cases`);
}

if (failures) {
  console.log(`\n${failures} failure(s)`);
  process.exit(1);
}
console.log('\nAll algorithms passed.');
