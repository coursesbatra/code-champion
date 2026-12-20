import { useState } from "react";
import { useConsoleLog } from "../../../hooks/useConsoleLog";
import { MethodButton } from "../../MethodButton";
import { VisualStage } from "../../VisualStage";
import styles from "./ClassObjectVisual.module.css";

const PRESETS = [
  { brand: "Tesla", colorName: "red", color: "#ef4444" },
  { brand: "BMW", colorName: "blue", color: "#3b82f6" },
  { brand: "Toyota", colorName: "green", color: "#22c55e" },
  { brand: "Ford", colorName: "orange", color: "#f97316" },
];
const MAX_SPEED = 200;

interface CarObject {
  id: number;
  variable: string;
  brand: string;
  colorName: string;
  color: string;
  speed: number;
}

function CarShape({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 120 56" className={styles.carShape} aria-hidden>
      <path d="M30 26 L42 10 H78 L92 26 Z" fill={color} opacity="0.75" />
      <path d="M45 24 L52 14 H63 V24 Z M67 24 V14 H76 L85 24 Z" fill="#e0f2fe" />
      <rect x="6" y="24" width="108" height="20" rx="8" fill={color} />
      <circle cx="30" cy="45" r="9" fill="#1f2937" />
      <circle cx="90" cy="45" r="9" fill="#1f2937" />
      <circle cx="30" cy="45" r="3.5" fill="#cbd5e1" />
      <circle cx="90" cy="45" r="3.5" fill="#cbd5e1" />
    </svg>
  );
}

/** One blueprint (class) → many objects, each with its own values. */
export function ClassObjectVisual({ hint }: { hint: string }) {
  const [cars, setCars] = useState<CarObject[]>([]);
  const [created, setCreated] = useState(0);
  const { lines, log, clear } = useConsoleLog();

  const next = PRESETS[created % PRESETS.length];
  const full = cars.length >= PRESETS.length;

  const createCar = () => {
    const variable = `car${created + 1}`;
    setCars((current) => [...current, { id: created, variable, speed: 0, ...next }]);
    setCreated(created + 1);
    log(`const ${variable} = new Car("${next.brand}", "${next.colorName}")`, "code");
    log(`${variable} is a new object: brand=${next.brand}, color=${next.colorName}, speed=0`);
  };

  const accelerate = (car: CarObject) => {
    const speed = Math.min(car.speed + 40, MAX_SPEED);
    setCars((current) => current.map((item) => (item.id === car.id ? { ...item, speed } : item)));
    log(`${car.variable}.accelerate(40)`, "code");
    log(`${car.brand} is going ${speed} km/h (other cars didn't change)`);
  };

  const remove = (car: CarObject) => setCars((current) => current.filter((item) => item.id !== car.id));

  const reset = () => {
    setCars([]);
    setCreated(0);
    clear();
  };

  return (
    <VisualStage hint={hint} lines={lines} onReset={reset}>
      <div className={styles.layout}>
        <div className={styles.blueprint}>
          <span className={styles.tag}>Class (blueprint)</span>
          <div className={styles.classBox}>
            <strong>class Car</strong>
            <div className={styles.compartment}>
              <span>brand: string</span>
              <span>color: string</span>
              <span>speed: number</span>
            </div>
            <div className={styles.compartment}>
              <span>accelerate(amount)</span>
            </div>
          </div>
          <MethodButton onClick={createCar} disabled={full}>
            new Car(&quot;{next.brand}&quot;, &quot;{next.colorName}&quot;)
          </MethodButton>
          {full && <span className={styles.full}>That&apos;s plenty! Reset to start again.</span>}
        </div>

        <div className={styles.arrow} aria-hidden>
          <span>new</span>→
        </div>

        <div className={styles.objects}>
          <span className={styles.tag}>Objects (instances) · {cars.length}</span>
          {cars.length === 0 && <p className={styles.empty}>No objects yet. The class alone holds no data.</p>}
          <div className={styles.grid}>
            {cars.map((car) => (
              <div key={car.id} className={styles.object} style={{ borderColor: car.color }}>
                <div className={styles.objectHead}>
                  <code>
                    {car.variable} : Car
                  </code>
                  <button type="button" className={styles.remove} onClick={() => remove(car)} aria-label="Remove">
                    ×
                  </button>
                </div>
                <CarShape color={car.color} />
                <dl className={styles.fields}>
                  <dt>brand</dt>
                  <dd>&quot;{car.brand}&quot;</dd>
                  <dt>color</dt>
                  <dd>
                    <span className={styles.swatch} style={{ background: car.color }} />
                    &quot;{car.colorName}&quot;
                  </dd>
                  <dt>speed</dt>
                  <dd>
                    <span className={styles.speedBar}>
                      <span style={{ width: `${(car.speed / MAX_SPEED) * 100}%`, background: car.color }} />
                    </span>
                    {car.speed}
                  </dd>
                </dl>
                <MethodButton onClick={() => accelerate(car)} disabled={car.speed >= MAX_SPEED}>
                  .accelerate(40)
                </MethodButton>
              </div>
            ))}
          </div>
        </div>
      </div>
    </VisualStage>
  );
}
