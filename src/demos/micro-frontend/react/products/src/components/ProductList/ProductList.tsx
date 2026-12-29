import { useState } from "react";
import { products } from "../../data/products";
import type { Product } from "../../types/product";
import { ProductCard } from "../ProductCard/ProductCard";
import styles from "./ProductList.module.css";

interface ProductListProps {
  /** The products app does not know what a cart is. It only says "this product was picked". */
  onAddToCart: (product: Product) => void;
}

/** Exposed to other apps as "products/ProductList". React.lazy needs a default export. */
export default function ProductList({ onAddToCart }: ProductListProps) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const visibleProducts = products.filter((product) => product.name.toLowerCase().includes(query));

  return (
    <section>
      <div className={styles.top}>
        <h1 className={styles.title}>Products</h1>
        <input
          type="search"
          className={styles.search}
          placeholder="Search products"
          aria-label="Search products"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {visibleProducts.length === 0 ? (
        <p>No products match your search.</p>
      ) : (
        <ul className={styles.grid}>
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
          ))}
        </ul>
      )}
    </section>
  );
}
