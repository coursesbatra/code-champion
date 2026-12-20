import { useState } from "react";
import { useConsoleLog } from "../../../hooks/useConsoleLog";
import { useTimedSteps } from "../../../hooks/useTimedSteps";
import { cx } from "../../../../../utils/cx";
import { VisualStage } from "../../VisualStage";
import styles from "./AbstractionVisual.module.css";

interface Action {
  id: string;
  icon: string;
  call: string;
  steps: string[];
  result: string;
}

const ACTIONS: Action[] = [
  {
    id: "start",
    icon: "🔑",
    call: "start()",
    steps: ["checkFuel()", "checkBattery()", "injectFuel()", "fireSparkPlugs()", "spinCrankshaft()"],
    result: "Engine running 🟢",
  },
  {
    id: "accelerate",
    icon: "⏩",
    call: "accelerate()",
    steps: ["readPedalPosition()", "openThrottle()", "increaseFuelFlow()", "shiftGear(3)"],
    result: "Speed: 60 km/h 🏎️",
  },
  {
    id: "brake",
    icon: "🛑",
    call: "brake()",
    steps: ["readBrakePedal()", "pressurizeBrakeFluid()", "clampBrakePads()", "runABS()"],
    result: "Car stopped safely 🅿️",
  },
];

/** A simple public surface (3 buttons) with many hidden steps behind each one. */
export function AbstractionVisual({ hint }: { hint: string }) {
  const [revealed, setRevealed] = useState(false);
  const [action, setAction] = useState<Action>(ACTIONS[0]);
  const [result, setResult] = useState<string | null>(null);
  const { step, running, run, reset: resetSteps } = useTimedSteps(450);
  const { lines, log, clear } = useConsoleLog();

  const press = (next: Action) => {
    setAction(next);
    setResult(null);
    log(`car.${next.call}`, "code");
    run(next.steps.length + 1, {
      onDone: () => {
        setResult(next.result);
        log(next.result);
      },
    });
  };

  const reset = () => {
    resetSteps();
    setResult(null);
    setRevealed(false);
    clear();
  };

  return (
    <VisualStage hint={hint} lines={lines} onReset={reset}>
      <div className={styles.layout}>
        <div className={styles.public}>
          <span className={styles.tag}>What you use: the public interface</span>
          <div className={styles.dashboard}>
            {ACTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={cx(styles.control, running && action.id === item.id && styles.pressed)}
                onClick={() => press(item)}
                disabled={running}
              >
                <span aria-hidden>{item.icon}</span>
                <code>{item.call}</code>
              </button>
            ))}
          </div>
          <div className={styles.display}>{running ? "Working…" : (result ?? "Ready. Press a button.")}</div>
        </div>

        <label className={styles.toggle}>
          <input type="checkbox" checked={revealed} onChange={(event) => setRevealed(event.target.checked)} />
          <span className={styles.switch} aria-hidden />
          👀 Show what&apos;s hidden inside
        </label>

        <div className={styles.hidden}>
          <span className={styles.tag}>What&apos;s hidden: private details of {action.call}</span>
          <ol className={cx(styles.steps, !revealed && styles.blurred)}>
            {action.steps.map((name, index) => (
              <li
                key={`${action.id}-${name}`}
                className={cx(index < step && styles.done, index === step && running && styles.current)}
              >
                <span className={styles.stepIcon} aria-hidden>
                  {index < step || (!running && step >= action.steps.length) ? "✓" : index === step ? "⚙️" : "○"}
                </span>
                <code>private {name}</code>
              </li>
            ))}
          </ol>
          {!revealed && (
            <div className={styles.cover}>
              <span aria-hidden>🔒</span>
              <strong>{action.steps.length} private steps</strong>
              <span>You don&apos;t need them to drive. Turn on the switch to peek.</span>
            </div>
          )}
        </div>
      </div>
    </VisualStage>
  );
}
