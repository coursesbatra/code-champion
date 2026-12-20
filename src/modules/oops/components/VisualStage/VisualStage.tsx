import type { ReactNode } from "react";
import type { LogLine } from "../../hooks/useConsoleLog";
import { cx } from "../../../../utils/cx";
import styles from "./VisualStage.module.css";

interface VisualStageProps {
  hint: string;
  children: ReactNode;
  /** Lines of the fake console; omit to hide it. */
  lines?: LogLine[];
  onReset?: () => void;
}

const PREFIX = { code: "›", out: "←", error: "✖" } as const;

/** The frame around every visualization: a hint bar, the stage and a small console. */
export function VisualStage({ hint, children, lines, onReset }: VisualStageProps) {
  return (
    <div className={styles.stage}>
      <div className={styles.bar}>
        <span className={styles.hint}>👆 {hint}</span>
        {onReset && (
          <button type="button" className={styles.reset} onClick={onReset}>
            ↺ Reset
          </button>
        )}
      </div>

      <div className={styles.canvas}>{children}</div>

      {lines && (
        <div className={styles.console} aria-live="polite">
          <span className={styles.consoleTitle}>Console</span>
          {lines.length === 0 && <span className={styles.empty}>Nothing yet: try the buttons above.</span>}
          {lines.map((line) => (
            <code key={line.id} className={cx(styles.line, styles[line.kind])}>
              <span aria-hidden>{PREFIX[line.kind]}</span> {line.text}
            </code>
          ))}
        </div>
      )}
    </div>
  );
}
