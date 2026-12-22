import type { SizeStock } from "../../types/catalog";
import styles from "./SizeSelector.module.css";

interface SizeSelectorProps {
  sizes: SizeStock[];
  selected: string | null;
  onSelect: (size: string) => void;
}

/** Round size buttons. Sold-out sizes are crossed out and can't be picked. */
export function SizeSelector({ sizes, selected, onSelect }: SizeSelectorProps) {
  return (
    <div className={styles.sizes} role="radiogroup" aria-label="Select size">
      {sizes.map(({ size, stock }) => (
        <button
          key={size}
          type="button"
          role="radio"
          aria-checked={selected === size}
          disabled={stock === 0}
          className={selected === size ? `${styles.size} ${styles.selected}` : styles.size}
          onClick={() => onSelect(size)}
        >
          {size}
        </button>
      ))}
    </div>
  );
}
