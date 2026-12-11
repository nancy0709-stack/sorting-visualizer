// Replays the steps recorded by the backend.
//
// Step types: c = compare, s = swap, w = write, r = read, p = pivot, d = done.
// Checkpoints (a snapshot every CHECK steps) make scrubbing and stepping
// backwards cheap: we only ever re-apply at most CHECK steps.

export const CHECK = 200;

function apply(arr, sorted, counts, s) {
  switch (s.t) {
    case 's': {
      const x = arr[s.i];
      arr[s.i] = arr[s.j];
      arr[s.j] = x;
      counts.writes += 2;
      break;
    }
    case 'w':
      arr[s.i] = s.v;
      counts.writes += 1;
      break;
    case 'c':
      counts.comparisons += 1;
      break;
    case 'd':
      sorted[s.i] = true;
      break;
    default:
      break;
  }
}

export function buildCheckpoints(initial, steps) {
  const arr = [...initial];
  const sorted = new Array(arr.length).fill(false);
  const counts = { comparisons: 0, writes: 0 };
  const snap = () => ({ arr: [...arr], sorted: [...sorted], counts: { ...counts } });
  const cps = [snap()];
  for (let k = 0; k < steps.length; k++) {
    apply(arr, sorted, counts, steps[k]);
    if ((k + 1) % CHECK === 0) cps.push(snap());
  }
  return cps;
}

/** State of the visualisation after the first `idx` steps have been applied. */
export function stateAt(steps, cps, idx) {
  const c = Math.floor(idx / CHECK);
  const base = cps[c];
  const arr = [...base.arr];
  const sorted = [...base.sorted];
  const counts = { ...base.counts };
  for (let k = c * CHECK; k < idx; k++) apply(arr, sorted, counts, steps[k]);
  return { arr, sorted, counts, op: idx > 0 ? steps[idx - 1] : null };
}
