import { useState, type CSSProperties, type ReactNode } from "react";
import { useConsoleLog } from "../../../hooks/useConsoleLog";
import { useTimedSteps } from "../../../hooks/useTimedSteps";
import { cx } from "../../../../../utils/cx";
import { MethodButton } from "../../MethodButton";
import { VisualStage } from "../../VisualStage";
import styles from "./PolymorphismVisual.module.css";

interface ShapeInfo {
  name: string;
  create: string;
  formula: string;
  area: number;
  color: string;
  draw: ReactNode;
}

const BASE: ShapeInfo[] = [
  {
    name: "Circle",
    create: "new Circle(2)",
    formula: "π × 2²",
    area: Math.PI * 4,
    color: "#3b82f6",
    draw: <circle cx="40" cy="40" r="30" />,
  },
  {
    name: "Square",
    create: "new Square(3)",
    formula: "3 × 3",
    area: 9,
    color: "#22c55e",
    draw: <rect x="12" y="12" width="56" height="56" rx="3" />,
  },
  {
    name: "Triangle",
    create: "new Triangle(4, 5)",
    formula: "4 × 5 ÷ 2",
    area: 10,
    color: "#a855f7",
    draw: <path d="M40 8 L72 70 H8 Z" />,
  },
];

const RECTANGLE: ShapeInfo = {
  name: "Rectangle",
  create: "new Rectangle(4, 2)",
  formula: "4 × 2",
  area: 8,
  color: "#f97316",
  draw: <rect x="4" y="22" width="72" height="36" rx="3" />,
};

/** The same call, shape.area(), runs a different formula on every object. */
export function PolymorphismVisual({ hint }: { hint: string }) {
  const [shapes, setShapes] = useState<ShapeInfo[]>(BASE);
  const { step, running, run, reset: resetSteps } = useTimedSteps(800);
  const { lines, log, clear } = useConsoleLog(8);
  const hasRectangle = shapes.includes(RECTANGLE);

  const callAll = () => {
    log("for (const shape of shapes) shape.area()", "code");
    run(shapes.length + 1, {
      onStep: (index) => {
        const shape = shapes[index];
        if (shape) log(`${shape.name}.area() → ${shape.formula} = ${shape.area.toFixed(2)}`);
      },
    });
  };

  const addRectangle = () => {
    resetSteps();
    setShapes([...BASE, RECTANGLE]);
    log("shapes.push(new Rectangle(4, 2))   // the loop doesn't change!", "code");
  };

  const reset = () => {
    resetSteps();
    setShapes(BASE);
    clear();
  };

  return (
    <VisualStage hint={hint} lines={lines} onReset={reset}>
      <div className={styles.layout}>
        <div className={styles.caller}>
          <span className={styles.tag}>Calling code (never changes)</span>
          <pre className={cx(styles.code, running && styles.codeRunning)}>
            <span className={styles.kw}>for</span> (const shape of shapes) {"{\n"}
            {"  "}
            <span className={styles.call}>shape.area()</span>;{"\n}"}
          </pre>
          <div className={styles.actions}>
            <MethodButton onClick={callAll} disabled={running}>
              ▶ shape.area() on each
            </MethodButton>
            <MethodButton onClick={addRectangle} disabled={running || hasRectangle}>
              + new Rectangle(4, 2)
            </MethodButton>
          </div>
        </div>

        <div className={styles.shapes}>
          {shapes.map((shape, index) => {
            const active = running && index === step;
            const done = step > index;
            return (
              <div
                key={shape.name}
                className={cx(styles.shape, active && styles.active, shape === RECTANGLE && styles.added)}
                style={{ "--shape": shape.color } as CSSProperties}
              >
                <svg viewBox="0 0 80 80" className={styles.figure} aria-hidden>
                  <g fill={shape.color}>{shape.draw}</g>
                </svg>
                <code className={styles.create}>{shape.create}</code>
                <span className={styles.method}>
                  {shape.name}.area() = <code>{shape.formula}</code>
                </span>
                <div className={cx(styles.result, done && styles.resultShown)}>
                  {done ? shape.area.toFixed(2) : active ? "…" : "?"}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </VisualStage>
  );
}
