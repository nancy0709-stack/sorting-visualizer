function barClass(i, op, sorted) {
  if (op) {
    if (op.t === 'c' && (op.i === i || op.j === i)) return 'bar cmp';
    if (op.t === 's' && (op.i === i || op.j === i)) return 'bar swap';
    if (op.t === 'w' && op.i === i) return 'bar write';
    if (op.t === 'r' && op.i === i) return 'bar read';
    if (op.t === 'p' && op.i === i) return 'bar pivot';
  }
  return sorted[i] ? 'bar sorted' : 'bar';
}

export default function Visualizer({ arr, sorted, op, max }) {
  const showValues = arr.length <= 30;
  return (
    <div className="stage" role="img" aria-label="Array bars">
      <div className="bars">
        {arr.map((v, i) => (
          <div
            key={i}
            className={barClass(i, op, sorted)}
            style={{ height: `${(v / max) * 100}%` }}
          >
            {showValues && <span>{v}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Legend() {
  const items = [
    ['', 'Unsorted'],
    ['cmp', 'Comparing'],
    ['swap', 'Swapping'],
    ['write', 'Writing'],
    ['read', 'Reading'],
    ['pivot', 'Pivot'],
    ['sorted', 'Sorted'],
  ];
  return (
    <ul className="legend">
      {items.map(([c, label]) => (
        <li key={label}>
          <span className={`swatch ${c}`} /> {label}
        </li>
      ))}
    </ul>
  );
}
