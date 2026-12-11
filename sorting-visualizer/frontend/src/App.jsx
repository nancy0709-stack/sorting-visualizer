import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchAlgorithms, runSort } from './api';
import { buildCheckpoints, stateAt } from './engine';
import { createBeeper, makeArray } from './utils';
import Visualizer, { Legend } from './components/Visualizer';
import Controls from './components/Controls';
import InfoPanel from './components/InfoPanel';
import CompareTable from './components/CompareTable';
import Sidebar from './components/Sidebar';
import './App.css';

const stepsPerSecond = (speed) => 2 * Math.pow(1.09, speed);

export default function App() {
  const [algos, setAlgos] = useState([]);
  const [selected, setSelected] = useState('bubble');

  const [size, setSize] = useState(40);
  const [arrayType, setArrayType] = useState('random');
  const [shuffleTick, setShuffleTick] = useState(0);
  const [initial, setInitial] = useState([]);

  const [run, setRun] = useState(null); // { base, steps, cps }
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(55);
  const [sound, setSound] = useState(false);

  const [sequence, setSequence] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const autoplayRef = useRef(false);
  const beepRef = useRef(null);

  // Load the algorithm list once.
  useEffect(() => {
    fetchAlgorithms()
      .then(setAlgos)
      .catch(() => setError('Cannot reach the backend. Start it with: cd backend && npm start'));
  }, []);

  // (Re)generate the array when size / type changes (debounced for the slider).
  useEffect(() => {
    const t = setTimeout(() => setInitial(makeArray(size, arrayType)), initial.length ? 200 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, arrayType, shuffleTick]);

  // Ask the backend for the recorded steps whenever the array or algorithm changes.
  useEffect(() => {
    if (!initial.length) return;
    let cancelled = false;
    setLoading(true);
    runSort(selected, initial)
      .then((res) => {
        if (cancelled) return;
        setRun({ base: initial, steps: res.steps, cps: buildCheckpoints(initial, res.steps) });
        setIdx(0);
        setPlaying(autoplayRef.current);
        autoplayRef.current = false;
        setError('');
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e.message);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selected, initial]);

  const total = run ? run.steps.length : 0;

  // Playback loop.
  useEffect(() => {
    if (!playing || !run) return;
    let raf;
    let last = performance.now();
    let acc = 0;
    const tick = (now) => {
      acc += ((now - last) / 1000) * stepsPerSecond(speed);
      last = now;
      const adv = Math.floor(acc);
      if (adv > 0) {
        acc -= adv;
        setIdx((i) => Math.min(run.steps.length, i + adv));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, run, speed]);

  // Stop playing when the run is complete.
  useEffect(() => {
    if (playing && run && idx >= run.steps.length) setPlaying(false);
  }, [idx, playing, run]);

  // Sequence mode: when one algorithm finishes, move on to the next.
  useEffect(() => {
    if (!sequence || !run || loading || idx < run.steps.length) return;
    const t = setTimeout(() => {
      const pos = algos.findIndex((a) => a.id === selected);
      if (pos >= 0 && pos < algos.length - 1) {
        autoplayRef.current = true;
        setSelected(algos[pos + 1].id);
      } else {
        setSequence(false);
      }
    }, 1500);
    return () => clearTimeout(t);
  }, [sequence, run, idx, loading, algos, selected]);

  const state = useMemo(() => (run ? stateAt(run.steps, run.cps, idx) : null), [run, idx]);
  const max = useMemo(() => (run ? Math.max(...run.base) : 1), [run]);

  // Optional sound.
  useEffect(() => {
    if (!sound || !playing || !state || !state.op || state.op.t === 'd') return;
    if (!beepRef.current) beepRef.current = createBeeper();
    beepRef.current(state.arr[state.op.i] / max);
  }, [idx]); // eslint-disable-line react-hooks/exhaustive-deps

  const algo = algos.find((a) => a.id === selected);
  const finished = total > 0 && idx >= total;

  function selectAlgo(id) {
    setSequence(false);
    setPlaying(false);
    if (id === selected) setIdx(0);
    setSelected(id);
  }

  function startSequence() {
    if (!algos.length) return;
    setSequence(true);
    autoplayRef.current = true;
    if (selected === algos[0].id) setInitial((a) => [...a]);
    else setSelected(algos[0].id);
  }

  function togglePlay() {
    if (!run) return;
    if (finished) {
      setIdx(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  }

  const pause = () => setPlaying(false);

  return (
    <div className="app">
      <header className="topbar">
        <h1>
          Sorting <span>Visualizer</span>
        </h1>
        <p>React frontend · Node.js backend records every step of each algorithm</p>
      </header>

      <div className="layout">
        <Sidebar
          algos={algos}
          selected={selected}
          onSelect={selectAlgo}
          sequence={sequence}
          onStartSequence={startSequence}
          onStopSequence={() => setSequence(false)}
        />

        <main className="main">
          {error && <div className="banner error">{error}</div>}
          {sequence && algo && (
            <div className="banner info">
              Sequence mode: {algos.findIndex((a) => a.id === selected) + 1} of {algos.length} — {algo.name}
            </div>
          )}

          <section className="panel viz">
            {state ? (
              <Visualizer arr={state.arr} sorted={state.sorted} op={state.op} max={max} />
            ) : (
              <div className="stage empty">{loading ? 'Loading…' : 'Waiting for data…'}</div>
            )}
            <Legend />
          </section>

          <section className="panel">
            <Controls
              playing={playing}
              idx={idx}
              total={total}
              speed={speed}
              size={size}
              arrayType={arrayType}
              sound={sound}
              disabled={!run || loading}
              onTogglePlay={togglePlay}
              onReset={() => {
                pause();
                setIdx(0);
              }}
              onStepBack={() => {
                pause();
                setIdx((i) => Math.max(0, i - 1));
              }}
              onStepForward={() => {
                pause();
                setIdx((i) => Math.min(total, i + 1));
              }}
              onSeek={(v) => {
                pause();
                setIdx(v);
              }}
              onSpeed={setSpeed}
              onSize={(v) => {
                setSequence(false);
                setSize(v);
              }}
              onArrayType={(t) => {
                setSequence(false);
                setArrayType(t);
              }}
              onShuffle={() => {
                setSequence(false);
                setShuffleTick((n) => n + 1);
              }}
              onCustom={(arr) => {
                setSequence(false);
                setInitial(arr);
              }}
              onSound={setSound}
            />
          </section>

          <InfoPanel algo={algo} stats={state ? state.counts : { comparisons: 0, writes: 0 }} done={finished} />
          <CompareTable array={initial} selected={selected} />
        </main>
      </div>
    </div>
  );
}
