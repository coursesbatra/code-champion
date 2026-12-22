import { useApi } from "../../hooks/useApi";
import type { Category } from "../../types/catalog";
import { PRICE_RANGES } from "../../utils/priceRanges";
import styles from "./FiltersPanel.module.css";

export interface FilterValues {
  subCategory: string;
  brand: string; // "Zentra,Novix": several brands, comma-separated (same as the API)
  minRating: string;
  price: string;
  fastDelivery: string; // "true" or ""
}

interface FiltersPanelProps {
  category?: Category;
  values: FilterValues;
  onChange: (key: keyof FilterValues, value: string) => void;
  onClear: () => void;
}

const RATINGS = ["4", "3", "2"];

/** Marketplace filters: sub-category, brands (from GET /api/brands), rating, price and fast delivery. */
export function FiltersPanel({ category, values, onChange, onClear }: FiltersPanelProps) {
  const { data: brands = [] } = useApi<string[]>(`/brands${category ? `?category=${category.id}` : ""}`);
  const hasFilters = Object.values(values).some(Boolean);
  const selectedBrands = values.brand ? values.brand.split(",") : [];

  function toggleBrand(brand: string) {
    const next = selectedBrands.includes(brand)
      ? selectedBrands.filter((name) => name !== brand)
      : [...selectedBrands, brand];
    onChange("brand", next.join(","));
  }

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
          <legend>Department</legend>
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

      {brands.length > 0 && (
        <fieldset className={styles.group}>
          <legend>Brand</legend>
          {brands.map((brand) => (
            <label key={brand} className={styles.option}>
              <input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleBrand(brand)} />
              {brand}
            </label>
          ))}
        </fieldset>
      )}

      <fieldset className={styles.group}>
        <legend>Customer rating</legend>
        {["", ...RATINGS].map((rating) => (
          <label key={rating || "any"} className={styles.option}>
            <input type="radio" name="minRating" checked={values.minRating === rating} onChange={() => onChange("minRating", rating)} />
            {rating ? `${rating}★ & up` : "Any rating"}
          </label>
        ))}
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Price</legend>
        {[{ id: "", label: "Any price" }, ...PRICE_RANGES].map((range) => (
          <label key={range.id || "any"} className={styles.option}>
            <input type="radio" name="price" checked={values.price === range.id} onChange={() => onChange("price", range.id)} />
            {range.label}
          </label>
        ))}
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Delivery</legend>
        <label className={styles.option}>
          <input
            type="checkbox"
            checked={values.fastDelivery === "true"}
            onChange={(event) => onChange("fastDelivery", event.target.checked ? "true" : "")}
          />
          Fast delivery (1–2 days)
        </label>
      </fieldset>
    </aside>
  );
}
