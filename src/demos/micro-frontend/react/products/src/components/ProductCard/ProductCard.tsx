import type { Product } from "../../types/product";
import { formatPrice } from "../../utils/formatPrice";
import styles from "./ProductCard.module.css";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <li className={styles.card}>
      <span className={styles.picture} aria-hidden="true">
        {product.emoji}
      </span>
      <p className={styles.category}>{product.category}</p>
      <h2 className={styles.name}>{product.name}</h2>
      <p className={styles.price}>{formatPrice(product.price)}</p>
      <button
        type="button"
        className={styles.add}
        aria-label={`Add ${product.name} to cart`}
        onClick={() => onAddToCart(product)}
      >
        Add to cart
      </button>
    </li>
  );
}
