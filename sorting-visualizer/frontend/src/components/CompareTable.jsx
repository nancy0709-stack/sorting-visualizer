import { useEffect, useState } from 'react';
import { compareAll } from '../api';

export default function CompareTable({ array, selected }) {
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Results are for one specific array - clear them when the array changes.
  useEffect(() => {
    setRows(null);
    setError('');
  }, [array]);

  async function run() {
    setLoading(true);
    setError('');
    try {
      const data = await compareAll(array);
      setRows(data.sort((a, b) => a.comparisons + a.writes - (b.comparisons + b.writes)));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const maxWork = rows ? Math.max(...rows.map((r) => r.comparisons + r.writes), 1) : 1;

  return (
    <section className="panel compare">
      <div className="info-head">
        <h2>Compare all algorithms</h2>
        <button className="btn" onClick={run} disabled={loading || !array.length}>
          {loading ? 'Running…' : rows ? 'Run again' : 'Run on this array'}
        </button>
      </div>
      <p className="hint">
        Runs all algorithms on the current array of {array.length} items and ranks them by
        comparisons + writes.
      </p>
      {error && <p className="error-text">{error}</p>}
      {rows && (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Algorithm</th>
              <th>Comparisons</th>
              <th>Writes</th>
              <th className="bar-col">Total work</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const work = r.comparisons + r.writes;
              return (
                <tr key={r.id} className={r.id === selected ? 'current' : ''}>
                  <td>{i + 1}</td>
                  <td>{r.name}</td>
                  <td>{r.comparisons.toLocaleString()}</td>
                  <td>{r.writes.toLocaleString()}</td>
                  <td className="bar-col">
                    <div className="meter">
                      <div style={{ width: `${(work / maxWork) * 100}%` }} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
