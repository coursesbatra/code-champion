import type { Variant } from "../../types/catalog";
import styles from "./VariantSelector.module.css";

interface VariantSelectorProps {
  /** What the options are: "Size", "Storage", "Colour"... */
  variantType: string;
  variants: Variant[];
  selected: string | null;
  onSelect: (label: string) => void;
}

/** Pill buttons for sizes, storage options, colours... Sold-out options are crossed out and can't be picked. */
export function VariantSelector({ variantType, variants, selected, onSelect }: VariantSelectorProps) {
  return (
    <div className={styles.options} role="radiogroup" aria-label={`Select ${variantType.toLowerCase()}`}>
      {variants.map(({ label, stock }) => (
        <button
          key={label}
          type="button"
          role="radio"
          aria-checked={selected === label}
          disabled={stock === 0}
          className={selected === label ? `${styles.option} ${styles.selected}` : styles.option}
          onClick={() => onSelect(label)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
