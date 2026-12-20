import { useCallback, useEffect, useRef, useState } from "react";

interface RunOptions {
  /** Called as each step starts (0, 1, 2…). */
  onStep?: (step: number) => void;
  /** Called after the last step. */
  onDone?: () => void;
}

/**
 * Plays steps 0…count-1 one after another, `delay` ms apart.
 * `step` stays on the last step when done, so finished results stay visible.
 */
export function useTimedSteps(delay = 650) {
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const stop = useCallback(() => window.clearInterval(timer.current), []);
  useEffect(() => stop, [stop]);

  const run = useCallback(
    (count: number, { onStep, onDone }: RunOptions = {}) => {
      stop();
      let current = 0;
      setStep(0);
      setRunning(true);
      onStep?.(0);
      timer.current = window.setInterval(() => {
        current += 1;
        if (current >= count) {
          stop();
          setRunning(false);
          onDone?.();
          return;
        }
        setStep(current);
        onStep?.(current);
      }, delay);
    },
    [delay, stop],
  );

  const reset = useCallback(() => {
    stop();
    setStep(-1);
    setRunning(false);
  }, [stop]);

  return { step, running, run, reset };
}
