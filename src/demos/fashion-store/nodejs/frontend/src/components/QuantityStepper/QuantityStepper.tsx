import styles from "./QuantityStepper.module.css";

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
}

/** − 2 + : never below 1, never above max (stock or the store's per-item limit). */
export function QuantityStepper({ value, max, onChange }: QuantityStepperProps) {
  return (
    <div className={styles.stepper}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}
