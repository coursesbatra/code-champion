import { productAddedToCart, selectQuantityInCart } from "../../store/cartSlice";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import type { Product } from "../../types/product";
import { Button } from "../Button/Button";
import styles from "./ProductCard.module.css";

/** One product. It only renders again when its own quantity in the cart changes. */
export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const quantityInCart = useAppSelector((state) => selectQuantityInCart(state, product.id));
  const isStockUsedUp = quantityInCart >= product.stock;

  return (
    <li className={styles.card}>
      <span className={styles.category}>{product.category.replaceAll("-", " ")}</span>
      <h2 className={styles.title}>{product.title}</h2>
      <p className={styles.info}>
        {product.brand} · ★ {product.rating}
      </p>
      <p className={styles.price}>${product.price}</p>
      <Button
        disabled={isStockUsedUp}
        onClick={() => dispatch(productAddedToCart({ productId: product.id, stock: product.stock }))}
      >
        {isStockUsedUp ? "No more in stock" : quantityInCart > 0 ? `Add one more (${quantityInCart})` : "Add to cart"}
      </Button>
    </li>
  );
}
