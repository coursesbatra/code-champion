import { useState } from "react";
import { useConsoleLog } from "../../../hooks/useConsoleLog";
import { useTimedSteps } from "../../../hooks/useTimedSteps";
import { cx } from "../../../../../utils/cx";
import { MethodButton } from "../../MethodButton";
import { VisualStage } from "../../VisualStage";
import styles from "./CompositionVisual.module.css";

interface EngineInfo {
  id: string;
  name: string;
  icon: string;
  sound: string;
  color: string;
}

const ENGINES: EngineInfo[] = [
  { id: "petrol", name: "PetrolEngine", icon: "⛽", sound: "Vroom! Vroom!", color: "#ef4444" },
  { id: "electric", name: "ElectricEngine", icon: "⚡", sound: "Hmmm… (silent)", color: "#0ea5e9" },
  { id: "hybrid", name: "HybridEngine", icon: "🔋", sound: "Purr… then hum", color: "#22c55e" },
];

const CHAIN = ["car.start()", "this.engine.start()"];

/** A Car HAS an Engine: swap the part and the same car code behaves differently. */
export function CompositionVisual({ hint }: { hint: string }) {
  const [engine, setEngine] = useState<EngineInfo>(ENGINES[0]);
  const [sound, setSound] = useState<string | null>(null);
  const { step, running, run, reset: resetSteps } = useTimedSteps(550);
  const { lines, log, clear } = useConsoleLog();

  const swap = (next: EngineInfo) => {
    resetSteps();
    setSound(null);
    setEngine(next);
    log(`car.swapEngine(new ${next.name}())`, "code");
    log(`Car's code is unchanged: only the part inside changed`);
  };

  const start = () => {
    setSound(null);
    log("car.start()", "code");
    run(CHAIN.length + 1, {
      onDone: () => {
        setSound(engine.sound);
        log(`"${engine.sound}"   ← Car delegated the work to ${engine.name}`);
      },
    });
  };

  const reset = () => {
    resetSteps();
    setSound(null);
    setEngine(ENGINES[0]);
    clear();
  };

  return (
    <VisualStage hint={hint} lines={lines} onReset={reset}>
      <div className={styles.layout}>
        <div className={styles.carObject}>
          <code className={styles.objectTitle}>car : Car</code>

          <div className={styles.carArea}>
            <svg viewBox="0 0 320 130" className={cx(styles.car, sound && styles.driving)} aria-hidden>
              <path d="M78 64 L108 30 H206 L242 64 Z" fill="var(--accent)" opacity="0.7" />
              <path d="M112 62 L128 38 H154 V62 Z M162 62 V38 H200 L224 62 Z" fill="#e0f2fe" />
              <rect x="20" y="60" width="280" height="42" rx="16" fill="var(--accent)" />
              <rect x="276" y="70" width="18" height="10" rx="3" fill="#fde68a" />
              <g className={styles.wheel}>
                <circle cx="80" cy="104" r="20" fill="#1f2937" />
                <circle cx="80" cy="104" r="8" fill="#cbd5e1" />
                <path d="M80 86 V122 M62 104 H98" stroke="#475569" strokeWidth="3" />
              </g>
              <g className={styles.wheel}>
                <circle cx="240" cy="104" r="20" fill="#1f2937" />
                <circle cx="240" cy="104" r="8" fill="#cbd5e1" />
                <path d="M240 86 V122 M222 104 H258" stroke="#475569" strokeWidth="3" />
              </g>
            </svg>
            {sound && (
              <span key={sound} className={styles.bubble}>
                {sound}
              </span>
            )}
          </div>

          <div className={styles.slot}>
            <span className={styles.slotLabel}>
              <span className={styles.diamond} aria-hidden>
                ◆
              </span>
              engine: Engine
            </span>
            <div key={engine.id} className={styles.engine} style={{ background: engine.color }}>
              <span aria-hidden>{engine.icon}</span>
              {engine.name}
            </div>
          </div>
        </div>

        <div className={styles.side}>
          <div>
            <span className={styles.tag}>Parts that fit the Engine interface</span>
            <div className={styles.tray}>
              {ENGINES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={cx(styles.part, item.id === engine.id && styles.installed)}
                  style={{ borderColor: item.color }}
                  onClick={() => swap(item)}
                  disabled={running || item.id === engine.id}
                >
                  <span aria-hidden>{item.icon}</span>
                  <code>new {item.name}()</code>
                  {item.id === engine.id && <span className={styles.installedTag}>installed</span>}
                </button>
              ))}
            </div>
          </div>

          <div>
            <MethodButton onClick={start} disabled={running}>
              ▶ car.start()
            </MethodButton>
            <ol className={styles.chain}>
              {[...CHAIN, `${engine.name}.start()`].map((call, index) => (
                <li key={call} className={cx(step >= index && styles.lit)}>
                  <code>{call}</code>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </VisualStage>
  );
}
