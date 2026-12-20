import styles from "./StepNumber.module.css";

export function StepNumber({ value }: { value: number }) {
  return <span className={styles.number}>{value}</span>;
}
