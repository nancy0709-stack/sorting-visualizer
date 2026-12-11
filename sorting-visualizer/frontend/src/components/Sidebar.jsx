export default function Sidebar({ algos, selected, onSelect, sequence, onStartSequence, onStopSequence }) {
  const groups = {};
  algos.forEach((a) => {
    (groups[a.category] ||= []).push(a);
  });

  return (
    <aside className="sidebar">
      <div className="seq-box">
        {sequence ? (
          <button className="btn danger wide" onClick={onStopSequence}>
            ■ Stop sequence
          </button>
        ) : (
          <button className="btn primary wide" onClick={onStartSequence}>
            ▶ Play all, one by one
          </button>
        )}
        <p className="hint">Runs all {algos.length} algorithms on the same array, back to back.</p>
      </div>

      {Object.entries(groups).map(([cat, list]) => (
        <section key={cat}>
          <h3>{cat}</h3>
          <ul>
            {list.map((a) => (
              <li key={a.id}>
                <button
                  className={`algo ${a.id === selected ? 'active' : ''}`}
                  onClick={() => onSelect(a.id)}
                >
                  <span>{a.name}</span>
                  <small>{a.average}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </aside>
  );
}
