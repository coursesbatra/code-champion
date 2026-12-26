import type { Product } from "../../types/catalog";
import { ProductCard } from "../ProductCard/ProductCard";
import styles from "./ProductGrid.module.css";

/** A responsive grid of product cards. */
export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className={styles.grid}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
