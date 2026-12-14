import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_INSTANT_STEPS = 600;

/** Returns the next state, or null when the simulation has finished. */
type Step<T> = (state: T) => T | null;

/**
 * Runs a pure step function over time. Visitors who prefer reduced motion see the
 * final state straight away instead of an animation.
 */
export function useSimulation<T>(initial: T | (() => T)) {
  const [state, setState] = useState(initial);
  const [running, setRunning] = useState(false);
  const latest = useRef(state);
  const timer = useRef<number | undefined>(undefined);

  const set = useCallback((next: T) => {
    latest.current = next;
    setState(next);
  }, []);

  const stop = useCallback(() => {
    clearInterval(timer.current);
    timer.current = undefined;
    setRunning(false);
  }, []);

  const run = useCallback(
    (step: Step<T>, interval = 16) => {
      stop();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let current = latest.current;
        for (let i = 0; i < MAX_INSTANT_STEPS; i++) {
          const next = step(current);
          if (next === null) break;
          current = next;
        }
        set(current);
        return;
      }
      setRunning(true);
      timer.current = window.setInterval(() => {
        const next = step(latest.current);
        if (next === null) stop();
        else set(next);
      }, interval);
    },
    [set, stop],
  );

  useEffect(() => stop, [stop]);
  return { state, set, run, stop, running };
}
