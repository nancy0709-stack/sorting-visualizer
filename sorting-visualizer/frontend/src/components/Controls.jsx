import { useState } from 'react';
import { ARRAY_TYPES, parseCustom } from '../utils';

export default function Controls({
  playing,
  idx,
  total,
  speed,
  size,
  arrayType,
  sound,
  disabled,
  onTogglePlay,
  onReset,
  onStepBack,
  onStepForward,
  onSeek,
  onSpeed,
  onSize,
  onArrayType,
  onShuffle,
  onCustom,
  onSound,
}) {
  const [custom, setCustom] = useState('');
  const [customError, setCustomError] = useState('');
  const finished = total > 0 && idx >= total;

  function submitCustom(e) {
    e.preventDefault();
    const res = parseCustom(custom);
    if (res.error) return setCustomError(res.error);
    setCustomError('');
    onCustom(res.array);
  }

  return (
    <div className="controls">
      <div className="row transport">
        <button className="btn icon" onClick={onReset} disabled={disabled} title="Back to start">
          ⏮
        </button>
        <button className="btn icon" onClick={onStepBack} disabled={disabled || idx === 0} title="Step back">
          ◀
        </button>
        <button className="btn primary play" onClick={onTogglePlay} disabled={disabled}>
          {playing ? '⏸ Pause' : finished ? '↻ Replay' : '▶ Play'}
        </button>
        <button className="btn icon" onClick={onStepForward} disabled={disabled || finished} title="Step forward">
          ▶
        </button>
        <input
          className="scrub"
          type="range"
          min="0"
          max={total}
          value={idx}
          onChange={(e) => onSeek(Number(e.target.value))}
          disabled={disabled}
          aria-label="Progress"
        />
        <span className="stepcount">
          {idx.toLocaleString()} / {total.toLocaleString()}
        </span>
      </div>

      <div className="row settings">
        <label>
          Speed
          <input type="range" min="1" max="100" value={speed} onChange={(e) => onSpeed(Number(e.target.value))} />
        </label>
        <label>
          Size: {size}
          <input type="range" min="5" max="200" value={size} onChange={(e) => onSize(Number(e.target.value))} />
        </label>
        <label>
          Data
          <select value={arrayType} onChange={(e) => onArrayType(e.target.value)}>
            {ARRAY_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" onClick={onShuffle}>
          ⟳ New array
        </button>
        <label className="check">
          <input type="checkbox" checked={sound} onChange={(e) => onSound(e.target.checked)} />
          Sound
        </label>
      </div>

      <form className="row custom" onSubmit={submitCustom}>
        <input
          type="text"
          placeholder="Custom array, e.g. 38, 27, 43, 3, 9, 82, 10"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          aria-label="Custom array"
        />
        <button className="btn" type="submit">
          Use array
        </button>
        {customError && <span className="error-text">{customError}</span>}
      </form>
    </div>
  );
}
