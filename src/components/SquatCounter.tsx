import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { EVERY_BIT, isInView, lessMotion } from '../lib/motion.ts';
import { look, pose, type Squat } from '../lib/squat.ts';

const START = { bend: 84, squat: { down: true, count: 0, note: 'Drag the slider, or press the button.' } satisfies Squat };

/** The counter from the app, to try by hand: bend the knee and see when a squat counts. */
export function SquatCounter() {
  const [{ bend, squat }, setState] = useState<{ bend: number; squat: Squat }>(START);
  const counter = useRef<HTMLDivElement>(null);
  /** Stops whatever is bending the knee now. */
  const running = useRef<() => void>(undefined);
  useEffect(() => () => running.current?.(), []);

  /** With a note, it goes on saying that, so that a screen reader doesn't report a squat nobody asked for. */
  function move(to: number, note?: string) {
    const now = performance.now();
    setState((was) => {
      const squat = look(was.squat, 180 - to, now);
      return { bend: to, squat: note ? { ...squat, note } : squat };
    });
  }

  function drag(to: number) {
    running.current?.();
    running.current = () => {};
    move(to);
  }

  /** One good squat in 2.2 seconds, or in two steps for people who asked for less motion. */
  function showOne(note = '') {
    running.current?.();
    setState((was) => ({ ...was, squat: { ...was.squat, down: false, note } }));

    if (lessMotion().matches) {
      move(92);
      const timer = setTimeout(() => move(8), 1200);
      running.current = () => clearTimeout(timer);
      return;
    }

    const start = performance.now();
    let request = 0;
    const step = () => {
      const part = Math.min(1, (performance.now() - start) / 2200);
      move(8 + 88 * Math.sin(Math.PI * part) ** 1.4, note);
      if (part < 1) request = requestAnimationFrame(step);
    };
    running.current = () => cancelAnimationFrame(request);
    step();
  }

  // It shows how: one squat by itself, as soon as you see the figure and its numbers.
  const showHow = useEffectEvent(() => {
    if (running.current || lessMotion().matches) return;
    showOne(START.squat.note);
  });
  useEffect(() => {
    const eyes = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || !isInView(entry, 0.75)) return;
        eyes.disconnect();
        showHow();
      },
      { threshold: EVERY_BIT },
    );
    if (counter.current) eyes.observe(counter.current);
    return () => eyes.disconnect();
  }, []);

  const { knee, hip, head, leg, body, arc } = pose(bend);
  return (
    <div className="panel">
      <div className="counter" ref={counter}>
        <svg role="img" aria-label="Side view of a person bending the knee" viewBox="60 -20 280 380">
          <path className="ground" d="M70 348h260" />
          <path className="body" d={body} />
          <path className="leg" d={leg} />
          <path className="angle" d={arc} />
          <circle className="head" cx={head.x} cy={head.y} r="20" />
          <circle className="joint" cx={hip.x} cy={hip.y} r="8" />
          <circle className="joint" cx={knee.x} cy={knee.y} r="8" />
          <circle className="joint" cx="190" cy="334" r="8" />
        </svg>
        <div>
          <p className="text-label quiet">Knee angle</p>
          <p className="text-heading">{`${Math.round(180 - bend)}°`}</p>
          <p className="text-label quiet">Squats</p>
          <p className="text-display blue">{squat.count}</p>
          <p className="strong told" role="status">
            {squat.note}
          </p>
        </div>
      </div>
      <label>
        <span className="text-label">Bend the knee</span>
        <input className="range" type="range" min="6" max="108" value={Math.round(bend)} onChange={(event) => drag(Number(event.target.value))} />
      </label>
      <button className="button" type="button" onClick={() => showOne()}>
        Do one squat
      </button>
    </div>
  );
}
