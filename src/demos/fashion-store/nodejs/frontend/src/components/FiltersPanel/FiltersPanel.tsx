import type { Category } from "../../types/catalog";
import { PRICE_RANGES } from "../../utils/priceRanges";
import styles from "./FiltersPanel.module.css";

export interface FilterValues {
  subCategory: string;
  size: string;
  price: string;
}

interface FiltersPanelProps {
  /** Without a category (search across the store) only the price filter makes sense. */
  category?: Category;
  values: FilterValues;
  onChange: (key: keyof FilterValues, value: string) => void;
  onClear: () => void;
}

/** The left-hand filters. It only reports changes: ShopPage keeps the values in the URL. */
export function FiltersPanel({ category, values, onChange, onClear }: FiltersPanelProps) {
  const hasFilters = Object.values(values).some(Boolean);

  return (
    <aside className={styles.panel}>
      <div className={styles.heading}>
        <h2>Filters</h2>
        {hasFilters && (
          <button type="button" className={styles.clear} onClick={onClear}>
            Clear all
          </button>
        )}
      </div>

      {category && (
        <fieldset className={styles.group}>
          <legend>Categories</legend>
          {[{ id: "", name: `All ${category.name}` }, ...category.subCategories].map((sub) => (
            <label key={sub.id || "all"} className={styles.option}>
              <input
                type="radio"
                name="subCategory"
                checked={values.subCategory === sub.id}
                onChange={() => onChange("subCategory", sub.id)}
              />
              {sub.name}
            </label>
          ))}
        </fieldset>
      )}

      {category && (
        <fieldset className={styles.group}>
          <legend>Size</legend>
          <div className={styles.pills}>
            {category.sizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={values.size === size}
                className={values.size === size ? `${styles.pill} ${styles.active}` : styles.pill}
                onClick={() => onChange("size", values.size === size ? "" : size)}
              >
                {size}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className={styles.group}>
        <legend>Price</legend>
        {[{ id: "", label: "Any price" }, ...PRICE_RANGES].map((range) => (
          <label key={range.id || "any"} className={styles.option}>
            <input type="radio" name="price" checked={values.price === range.id} onChange={() => onChange("price", range.id)} />
            {range.label}
          </label>
        ))}
      </fieldset>
    </aside>
  );
}
