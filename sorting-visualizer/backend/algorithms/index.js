/**
 * Sorting algorithms that RECORD their work instead of just sorting.
 *
 * Every algorithm receives a "recorder" `r` and works on `r.a` (a private copy
 * of the input). Each interesting action is logged as a step:
 *
 *   { t: 'c', i, j }  compare  - elements at i and j are being compared
 *   { t: 's', i, j }  swap     - elements at i and j exchange places
 *   { t: 'w', i, v }  write    - position i is overwritten with value v
 *   { t: 'r', i }     read     - position i is being read (non-comparison sorts)
 *   { t: 'p', i }     pivot    - position i is highlighted as a pivot
 *   { t: 'd', i }     done     - position i is now in its final sorted place
 *
 * The frontend replays these steps, so it never has to run the algorithm.
 */

function createRecorder(input) {
  const a = [...input];
  const steps = [];
  let comparisons = 0;
  let writes = 0;

  return {
    a,
    steps,
    stats: () => ({ comparisons, writes }),
    compare(i, j) {
      comparisons++;
      steps.push({ t: 'c', i, j });
    },
    swap(i, j) {
      if (i === j) return;
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
      writes += 2;
      steps.push({ t: 's', i, j });
    },
    set(i, v) {
      a[i] = v;
      writes++;
      steps.push({ t: 'w', i, v });
    },
    read(i) {
      steps.push({ t: 'r', i });
    },
    pivot(i) {
      steps.push({ t: 'p', i });
    },
    done(i) {
      steps.push({ t: 'd', i });
    },
  };
}

const algorithms = {
  bubble: {
    meta: {
      name: 'Bubble Sort',
      category: 'Comparison',
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: true,
      description:
        'Repeatedly steps through the list, compares neighbours and swaps them if they are in the wrong order. The largest value "bubbles up" to the end on every pass.',
      how: [
        'Compare each pair of adjacent elements.',
        'Swap them if the left one is bigger.',
        'After each pass the largest remaining element is in its final place.',
        'Stop early if a full pass makes no swaps.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      for (let end = n - 1; end > 0; end--) {
        let swapped = false;
        for (let j = 0; j < end; j++) {
          r.compare(j, j + 1);
          if (a[j] > a[j + 1]) {
            r.swap(j, j + 1);
            swapped = true;
          }
        }
        r.done(end);
        if (!swapped) break;
      }
    },
  },

  selection: {
    meta: {
      name: 'Selection Sort',
      category: 'Comparison',
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: false,
      description:
        'Finds the smallest element in the unsorted part and swaps it to the front. Makes very few swaps (at most n-1), but always does the same number of comparisons.',
      how: [
        'Scan the unsorted part to find the minimum.',
        'Swap the minimum with the first unsorted element.',
        'Grow the sorted prefix by one.',
        'Repeat until the whole list is sorted.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      for (let i = 0; i < n - 1; i++) {
        let min = i;
        for (let j = i + 1; j < n; j++) {
          r.compare(min, j);
          if (a[j] < a[min]) min = j;
        }
        r.swap(i, min);
        r.done(i);
      }
    },
  },

  insertion: {
    meta: {
      name: 'Insertion Sort',
      category: 'Comparison',
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: true,
      description:
        'Builds the sorted list one element at a time, like sorting playing cards in your hand. Each new element is moved left until it sits in the right place.',
      how: [
        'Treat the first element as a sorted list of one.',
        'Take the next element and compare it with the sorted part, right to left.',
        'Shift it left while it is smaller than its neighbour.',
        'Excellent on small or nearly sorted data.',
      ],
    },
    run(r) {
      const a = r.a;
      for (let i = 1; i < a.length; i++) {
        let j = i;
        while (j > 0) {
          r.compare(j - 1, j);
          if (a[j - 1] > a[j]) {
            r.swap(j - 1, j);
            j--;
          } else break;
        }
      }
    },
  },

  shell: {
    meta: {
      name: 'Shell Sort',
      category: 'Comparison',
      best: 'O(n log n)',
      average: '~O(n^1.5)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: false,
      description:
        'A generalisation of insertion sort that first sorts elements far apart, then gradually reduces the gap. By the final gap of 1 the list is almost sorted.',
      how: [
        'Start with a large gap (n/2).',
        'Do an insertion sort on elements that are one gap apart.',
        'Halve the gap and repeat.',
        'The last pass with gap 1 is a cheap plain insertion sort.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
        for (let i = gap; i < n; i++) {
          let j = i;
          while (j >= gap) {
            r.compare(j - gap, j);
            if (a[j - gap] > a[j]) {
              r.swap(j - gap, j);
              j -= gap;
            } else break;
          }
        }
      }
    },
  },

  merge: {
    meta: {
      name: 'Merge Sort',
      category: 'Divide & Conquer',
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
      stable: true,
      description:
        'Splits the list in half, sorts each half recursively, then merges the two sorted halves. Guaranteed O(n log n) regardless of input.',
      how: [
        'Split the array into two halves.',
        'Recursively sort each half.',
        'Merge: repeatedly take the smaller front element of the two halves.',
        'Values are written back into the array as they are merged.',
      ],
    },
    run(r) {
      const a = r.a;
      function sort(lo, hi) {
        if (lo >= hi) return;
        const mid = (lo + hi) >> 1;
        sort(lo, mid);
        sort(mid + 1, hi);
        const L = a.slice(lo, mid + 1);
        const R = a.slice(mid + 1, hi + 1);
        let i = 0;
        let j = 0;
        let k = lo;
        while (i < L.length && j < R.length) {
          r.compare(lo + i, mid + 1 + j);
          if (L[i] <= R[j]) r.set(k++, L[i++]);
          else r.set(k++, R[j++]);
        }
        while (i < L.length) r.set(k++, L[i++]);
        while (j < R.length) r.set(k++, R[j++]);
      }
      sort(0, a.length - 1);
    },
  },

  quick: {
    meta: {
      name: 'Quick Sort',
      category: 'Divide & Conquer',
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n²)',
      space: 'O(log n)',
      stable: false,
      description:
        'Picks a pivot, partitions the list so smaller elements go left and larger go right, then recursively sorts both sides. Usually the fastest in practice.',
      how: [
        'Choose the last element as the pivot (shown in purple).',
        'Move everything smaller than the pivot to the left side.',
        'Place the pivot in its final position.',
        'Recursively sort the left and right parts.',
      ],
    },
    run(r) {
      const a = r.a;
      function qs(lo, hi) {
        if (lo > hi) return;
        if (lo === hi) {
          r.done(lo);
          return;
        }
        r.pivot(hi);
        const p = a[hi];
        let i = lo;
        for (let j = lo; j < hi; j++) {
          r.compare(j, hi);
          if (a[j] < p) {
            r.swap(i, j);
            i++;
          }
        }
        r.swap(i, hi);
        r.done(i);
        qs(lo, i - 1);
        qs(i + 1, hi);
      }
      qs(0, a.length - 1);
    },
  },

  heap: {
    meta: {
      name: 'Heap Sort',
      category: 'Comparison',
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(1)',
      stable: false,
      description:
        'Turns the array into a max-heap, then repeatedly moves the largest element (the root) to the end and restores the heap on the remaining elements.',
      how: [
        'Build a max-heap so every parent is >= its children.',
        'Swap the root (largest) with the last heap element.',
        'Shrink the heap by one and sift the new root down.',
        'Repeat until the heap is empty.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      function sift(size, i) {
        for (;;) {
          const l = 2 * i + 1;
          const rt = 2 * i + 2;
          let m = i;
          if (l < size) {
            r.compare(l, m);
            if (a[l] > a[m]) m = l;
          }
          if (rt < size) {
            r.compare(rt, m);
            if (a[rt] > a[m]) m = rt;
          }
          if (m === i) return;
          r.swap(i, m);
          i = m;
        }
      }
      for (let i = (n >> 1) - 1; i >= 0; i--) sift(n, i);
      for (let end = n - 1; end > 0; end--) {
        r.swap(0, end);
        r.done(end);
        sift(end, 0);
      }
    },
  },

  counting: {
    meta: {
      name: 'Counting Sort',
      category: 'Non-comparison',
      best: 'O(n + k)',
      average: 'O(n + k)',
      worst: 'O(n + k)',
      space: 'O(k)',
      stable: true,
      description:
        'Counts how many times each value occurs, then writes the values back in order. No comparisons at all - k is the range of the values.',
      how: [
        'Scan the array once and count occurrences of every value (blue).',
        'Walk through the counts from smallest to largest value.',
        'Write each value back as many times as it was counted (red).',
        'Great when the value range k is small compared to n.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      const max = Math.max(...a);
      const count = new Array(max + 1).fill(0);
      for (let i = 0; i < n; i++) {
        r.read(i);
        count[a[i]]++;
      }
      let k = 0;
      for (let v = 0; v <= max; v++) {
        for (let c = count[v]; c > 0; c--) {
          r.set(k, v);
          r.done(k);
          k++;
        }
      }
    },
  },

  radix: {
    meta: {
      name: 'Radix Sort (LSD)',
      category: 'Non-comparison',
      best: 'O(d·(n + b))',
      average: 'O(d·(n + b))',
      worst: 'O(d·(n + b))',
      space: 'O(n + b)',
      stable: true,
      description:
        'Sorts numbers digit by digit, starting from the least significant digit, using a stable counting sort for each digit. d is the number of digits, b the base (10).',
      how: [
        'Sort all numbers by their ones digit (stable).',
        'Then by the tens digit, then hundreds, and so on.',
        'Because each pass is stable, earlier digit order is preserved.',
        'After the most significant digit pass the list is fully sorted.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      const max = Math.max(...a);
      for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
        const out = new Array(n);
        const count = new Array(10).fill(0);
        for (let i = 0; i < n; i++) {
          r.read(i);
          count[Math.floor(a[i] / exp) % 10]++;
        }
        for (let d = 1; d < 10; d++) count[d] += count[d - 1];
        for (let i = n - 1; i >= 0; i--) {
          const d = Math.floor(a[i] / exp) % 10;
          out[--count[d]] = a[i];
        }
        for (let i = 0; i < n; i++) r.set(i, out[i]);
      }
    },
  },

  bucket: {
    meta: {
      name: 'Bucket Sort',
      category: 'Non-comparison',
      best: 'O(n + k)',
      average: 'O(n + k)',
      worst: 'O(n²)',
      space: 'O(n + k)',
      stable: true,
      description:
        'Distributes elements into a number of buckets by value range, sorts each bucket (here with insertion sort), then concatenates the buckets in order.',
      how: [
        'Create about √n buckets covering the value range.',
        'Scatter every element into its bucket (blue).',
        'Sort each small bucket on its own.',
        'Write the buckets back into the array one after another (red).',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      const max = Math.max(...a);
      const k = Math.max(2, Math.round(Math.sqrt(n)));
      const buckets = Array.from({ length: k }, () => []);
      for (let i = 0; i < n; i++) {
        r.read(i);
        const b = Math.min(k - 1, Math.floor((a[i] / (max + 1)) * k));
        buckets[b].push(a[i]);
      }
      for (const b of buckets) {
        for (let x = 1; x < b.length; x++) {
          const key = b[x];
          let y = x - 1;
          while (y >= 0 && b[y] > key) {
            b[y + 1] = b[y];
            y--;
          }
          b[y + 1] = key;
        }
      }
      let pos = 0;
      for (const b of buckets) for (const v of b) r.set(pos++, v);
    },
  },

  cocktail: {
    meta: {
      name: 'Cocktail Shaker Sort',
      category: 'Comparison',
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: true,
      description:
        'A bidirectional bubble sort. It bubbles the largest element to the right, then the smallest to the left, shaking back and forth.',
      how: [
        'Forward pass: bubble the largest remaining value to the right end.',
        'Backward pass: bubble the smallest remaining value to the left end.',
        'Shrink both ends and repeat.',
        'Stops when a pass makes no swaps.',
      ],
    },
    run(r) {
      const a = r.a;
      let lo = 0;
      let hi = a.length - 1;
      let swapped = true;
      while (swapped && lo < hi) {
        swapped = false;
        for (let i = lo; i < hi; i++) {
          r.compare(i, i + 1);
          if (a[i] > a[i + 1]) {
            r.swap(i, i + 1);
            swapped = true;
          }
        }
        r.done(hi);
        hi--;
        if (!swapped) break;
        swapped = false;
        for (let i = hi; i > lo; i--) {
          r.compare(i - 1, i);
          if (a[i - 1] > a[i]) {
            r.swap(i - 1, i);
            swapped = true;
          }
        }
        r.done(lo);
        lo++;
      }
    },
  },

  comb: {
    meta: {
      name: 'Comb Sort',
      category: 'Comparison',
      best: 'O(n log n)',
      average: '~O(n log n)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: false,
      description:
        'An improvement on bubble sort that compares elements a large gap apart, shrinking the gap by a factor of 1.3 each round. This quickly removes small values stuck at the end ("turtles").',
      how: [
        'Start with gap = n.',
        'Shrink the gap by dividing by 1.3.',
        'Compare and swap elements that are `gap` apart.',
        'When the gap reaches 1 it finishes like bubble sort.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      let gap = n;
      let swapped = true;
      while (gap > 1 || swapped) {
        gap = Math.max(1, Math.floor(gap / 1.3));
        swapped = false;
        for (let i = 0; i + gap < n; i++) {
          r.compare(i, i + gap);
          if (a[i] > a[i + gap]) {
            r.swap(i, i + gap);
            swapped = true;
          }
        }
      }
    },
  },

  gnome: {
    meta: {
      name: 'Gnome Sort',
      category: 'Comparison',
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: true,
      description:
        'Like a garden gnome sorting flower pots: step forward if the pots are in order, otherwise swap them and step back. Very simple, similar to insertion sort.',
      how: [
        'Look at the current element and the one before it.',
        'If they are in order, move forward.',
        'If not, swap them and move back one step.',
        'Reaching the end means the list is sorted.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      let i = 0;
      while (i < n) {
        if (i === 0) {
          i++;
          continue;
        }
        r.compare(i - 1, i);
        if (a[i - 1] <= a[i]) i++;
        else {
          r.swap(i - 1, i);
          i--;
        }
      }
    },
  },

  cycle: {
    meta: {
      name: 'Cycle Sort',
      category: 'Comparison',
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: false,
      description:
        'Rotates elements along permutation cycles so every value is written directly to its final position. It performs the theoretical minimum number of writes.',
      how: [
        'Take an element and count how many values are smaller - that is its final index.',
        'Write it there, picking up the value it displaced.',
        'Keep going until the cycle returns to the start position.',
        'Repeat for every position.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      for (let cs = 0; cs < n - 1; cs++) {
        let item = a[cs];
        let pos = cs;
        for (let i = cs + 1; i < n; i++) {
          r.compare(i, cs);
          if (a[i] < item) pos++;
        }
        if (pos === cs) {
          r.done(cs);
          continue;
        }
        while (item === a[pos]) pos++;
        let tmp = a[pos];
        r.set(pos, item);
        item = tmp;

        while (pos !== cs) {
          pos = cs;
          for (let i = cs + 1; i < n; i++) {
            r.compare(i, cs);
            if (a[i] < item) pos++;
          }
          while (item === a[pos]) pos++;
          if (item !== a[pos]) {
            tmp = a[pos];
            r.set(pos, item);
            item = tmp;
          }
        }
        r.done(cs);
      }
    },
  },

  oddeven: {
    meta: {
      name: 'Odd-Even Sort',
      category: 'Comparison',
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      stable: true,
      description:
        'Alternates between comparing odd/even indexed pairs and even/odd indexed pairs. Originally designed for parallel processors, since every pair in a phase is independent.',
      how: [
        'Odd phase: compare pairs (1,2), (3,4), (5,6)...',
        'Even phase: compare pairs (0,1), (2,3), (4,5)...',
        'Swap any pair that is out of order.',
        'Repeat both phases until no swaps happen.',
      ],
    },
    run(r) {
      const a = r.a;
      const n = a.length;
      let sorted = false;
      while (!sorted) {
        sorted = true;
        for (const start of [1, 0]) {
          for (let i = start; i + 1 < n; i += 2) {
            r.compare(i, i + 1);
            if (a[i] > a[i + 1]) {
              r.swap(i, i + 1);
              sorted = false;
            }
          }
        }
      }
    },
  },
};

/**
 * Run one algorithm on `input` and return the recorded steps plus statistics.
 */
function runAlgorithm(id, input) {
  const algo = algorithms[id];
  if (!algo) throw new Error(`Unknown algorithm "${id}"`);

  const r = createRecorder(input);
  const t0 = process.hrtime.bigint();
  algo.run(r);
  const timeMs = Number(process.hrtime.bigint() - t0) / 1e6;

  const correct = r.a.every((v, i, arr) => i === 0 || arr[i - 1] <= v);

  // Final sweep: mark everything as sorted (the frontend animates it green).
  for (let i = 0; i < r.a.length; i++) r.done(i);

  return {
    id,
    name: algo.meta.name,
    steps: r.steps,
    result: r.a,
    correct,
    timeMs,
    ...r.stats(),
    stepCount: r.steps.length,
  };
}

module.exports = { algorithms, runAlgorithm };
