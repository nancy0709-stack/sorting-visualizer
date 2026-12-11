export const MIN_VAL = 5;
export const MAX_VAL = 100;

export const ARRAY_TYPES = [
  { id: 'random', label: 'Random' },
  { id: 'nearly', label: 'Nearly sorted' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'few', label: 'Few unique' },
  { id: 'sorted', label: 'Already sorted' },
];

export function makeArray(n, type = 'random') {
  const rnd = () => MIN_VAL + Math.floor(Math.random() * (MAX_VAL - MIN_VAL + 1));
  let a = Array.from({ length: n }, rnd);

  switch (type) {
    case 'sorted':
      a.sort((x, y) => x - y);
      break;
    case 'reversed':
      a.sort((x, y) => y - x);
      break;
    case 'nearly':
      a.sort((x, y) => x - y);
      for (let k = 0; k < Math.max(1, Math.floor(n / 10)); k++) {
        const i = Math.floor(Math.random() * n);
        const j = Math.floor(Math.random() * n);
        [a[i], a[j]] = [a[j], a[i]];
      }
      break;
    case 'few': {
      const pool = Array.from({ length: 4 }, rnd);
      a = a.map(() => pool[Math.floor(Math.random() * pool.length)]);
      break;
    }
    default:
      break;
  }
  return a;
}

/** Parses "5, 3 8 1" into [5, 3, 8, 1]. Returns { array } or { error }. */
export function parseCustom(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  const nums = parts.map(Number);
  if (nums.length < 2) return { error: 'Enter at least 2 numbers.' };
  if (nums.length > 300) return { error: 'Use at most 300 numbers.' };
  if (!nums.every((v) => Number.isInteger(v) && v >= 1 && v <= 999)) {
    return { error: 'Use whole numbers from 1 to 999.' };
  }
  return { array: nums };
}

/** Tiny WebAudio beeper used by the optional sound effect. */
export function createBeeper() {
  let ctx = null;
  let last = 0;
  return (norm) => {
    const now = performance.now();
    if (now - last < 25) return;
    last = now;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 180 + Math.max(0, Math.min(1, norm)) * 900;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  };
}
