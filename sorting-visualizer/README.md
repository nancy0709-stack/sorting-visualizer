# Sorting Visualizer

Watch 15 sorting algorithms solve an array step by step.

- **Frontend:** React (Vite)
- **Backend:** Node.js + Express

## How it works

The Node.js backend runs each algorithm and **records every action** it takes
(compare, swap, write, read, pivot, "now sorted"). The React app asks the API
for that list of steps and replays it as animated bars. Because playback is just
replaying data, you can pause, scrub, step forwards and backwards, and change
the speed at any time.

```
React UI  --POST /api/sort {algorithm, array}-->  Express
React UI  <--------- steps + statistics ---------  algorithms/index.js
```

## Algorithms included

Bubble, Selection, Insertion, Shell, Merge, Quick, Heap, Counting, Radix (LSD),
Bucket, Cocktail Shaker, Comb, Gnome, Cycle, Odd-Even.

## Features

- Animated bars with colour legend (comparing, swapping, writing, reading, pivot, sorted)
- Play / pause / step forward / step back / scrub bar / speed slider
- **"Play all, one by one"** - runs every algorithm in order on the same array
- Array size slider (5-200) and data types: random, nearly sorted, reversed, few unique, already sorted
- Custom array input (e.g. `38, 27, 43, 3, 9, 82, 10`)
- Info panel per algorithm: description, how it works, best/average/worst time, space, stability
- Live comparison and write counters for the current run
- "Compare all algorithms" table (runs all of them on your current array)
- Optional sound effects

## Getting started

Requires Node.js 18 or newer.

```bash
# 1. install everything (root, backend, frontend)
npm install                # installs "concurrently" for the dev script
npm run install:all

# 2. start backend (port 5000) and frontend (port 5173) together
npm run dev
```

Open http://localhost:5173.

Or run them separately:

```bash
cd backend  && npm install && npm run dev     # API on :5000
cd frontend && npm install && npm run dev     # UI on :5173 (proxies /api to :5000)
```

### Production

```bash
npm run build     # builds frontend/dist
npm start         # Express serves the API *and* the built React app on :5000
```

Set `VITE_API_URL` in the frontend if you host the API on a different domain.

### Tests

```bash
npm test
```

Checks every algorithm on 48 inputs (random, sorted, reversed, duplicates,
tiny arrays, fuzzed arrays) and verifies that replaying the recorded steps
produces the sorted array.

## API

| Method | Route             | Body                    | Returns                                              |
| ------ | ----------------- | ----------------------- | ---------------------------------------------------- |
| GET    | `/api/algorithms` | -                       | List of algorithms with metadata                     |
| POST   | `/api/sort`       | `{ algorithm, array }`  | `{ steps, result, comparisons, writes, ... }`        |
| POST   | `/api/compare`    | `{ array }`             | Statistics for all algorithms on that array          |
| GET    | `/api/health`     | -                       | `{ status: "ok" }`                                   |

Arrays must contain 2-300 integers between 1 and 999.

## Adding a new algorithm

1. Open `backend/algorithms/index.js`.
2. Add an entry to the `algorithms` object with `meta` (name, complexity,
   description, `how` steps) and a `run(r)` function. Work on `r.a` and call
   `r.compare(i, j)`, `r.swap(i, j)`, `r.set(i, value)`, `r.read(i)`,
   `r.pivot(i)` and `r.done(i)` for every action you want animated.
3. Run `npm test`. It picks the new algorithm up automatically, and the UI
   lists it without any frontend change.

## Project structure

```
sorting-visualizer/
├── backend/
│   ├── server.js              Express API (+ serves built frontend)
│   ├── algorithms/index.js    All algorithms + step recorder
│   └── test.js                Correctness tests
└── frontend/
    └── src/
        ├── App.jsx            State, fetching, playback loop
        ├── engine.js          Step replay with checkpoints
        ├── api.js             API client
        ├── utils.js           Array generators, sound
        └── components/        Visualizer, Controls, Sidebar, InfoPanel, CompareTable
```
