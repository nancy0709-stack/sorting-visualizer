// Set VITE_API_URL if the backend is hosted on a different origin.
const BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const fetchAlgorithms = () => request('/api/algorithms');

export const runSort = (algorithm, array) =>
  request('/api/sort', { method: 'POST', body: JSON.stringify({ algorithm, array }) });

export const compareAll = (array) =>
  request('/api/compare', { method: 'POST', body: JSON.stringify({ array }) });
