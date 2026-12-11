export default function InfoPanel({ algo, stats, done }) {
  if (!algo) return null;
  const cells = [
    ['Best', algo.best],
    ['Average', algo.average],
    ['Worst', algo.worst],
    ['Space', algo.space],
    ['Stable', algo.stable ? 'Yes' : 'No'],
  ];

  return (
    <section className="panel info">
      <div className="info-head">
        <h2>{algo.name}</h2>
        <span className="tag">{algo.category}</span>
        {done && <span className="tag ok">Sorted ✓</span>}
      </div>
      <p>{algo.description}</p>

      <div className="complexity">
        {cells.map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div>
          <h4>How it works</h4>
          <ol>
            {algo.how.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
        <div>
          <h4>This run</h4>
          <dl className="stats">
            <dt>Comparisons</dt>
            <dd>{stats.comparisons.toLocaleString()}</dd>
            <dt>Array writes</dt>
            <dd>{stats.writes.toLocaleString()}</dd>
          </dl>
        </div>
      </div>
    </section>
  );
}
