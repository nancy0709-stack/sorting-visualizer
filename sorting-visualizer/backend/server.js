const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { algorithms, runAlgorithm } = require('./algorithms');

const app = express();
const PORT = process.env.PORT || 5000;

const MIN_LEN = 2;
const MAX_LEN = 300;
const MIN_VAL = 1;
const MAX_VAL = 999;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

/** Returns an error string, or null when the array is valid. */
function validateArray(arr) {
  if (!Array.isArray(arr)) return '`array` must be an array of integers.';
  if (arr.length < MIN_LEN || arr.length > MAX_LEN) {
    return `Array length must be between ${MIN_LEN} and ${MAX_LEN}.`;
  }
  const ok = arr.every(
    (v) => Number.isInteger(v) && v >= MIN_VAL && v <= MAX_VAL
  );
  if (!ok) return `Every value must be an integer between ${MIN_VAL} and ${MAX_VAL}.`;
  return null;
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// List all algorithms with their metadata (name, complexity, description...).
app.get('/api/algorithms', (req, res) => {
  const list = Object.entries(algorithms).map(([id, a]) => ({ id, ...a.meta }));
  res.json(list);
});

// Run one algorithm and return every recorded step.
app.post('/api/sort', (req, res) => {
  const { algorithm, array } = req.body || {};
  if (!algorithms[algorithm]) {
    return res.status(400).json({ error: `Unknown algorithm "${algorithm}".` });
  }
  const err = validateArray(array);
  if (err) return res.status(400).json({ error: err });

  res.json(runAlgorithm(algorithm, array));
});

// Run every algorithm on the same array and return only the statistics.
app.post('/api/compare', (req, res) => {
  const { array } = req.body || {};
  const err = validateArray(array);
  if (err) return res.status(400).json({ error: err });

  const rows = Object.keys(algorithms).map((id) => {
    const { name, comparisons, writes, stepCount, timeMs, correct } = runAlgorithm(id, array);
    return { id, name, comparisons, writes, stepCount, timeMs, correct };
  });
  res.json(rows);
});

// In production, serve the built React app from the same server.
const dist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`Sorting visualizer API running on http://localhost:${PORT}`);
});
