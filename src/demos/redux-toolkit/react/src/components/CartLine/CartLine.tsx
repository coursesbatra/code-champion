import {
  productAddedToCart,
  productQuantityDecreased,
  productRemovedFromCart,
  type CartItem,
} from "../../store/cartSlice";
import { useAppDispatch } from "../../store/hooks";
import type { Product } from "../../types/product";
import { Button } from "../Button/Button";
import styles from "./CartLine.module.css";

interface CartLineProps {
  item: CartItem;
  /** undefined while the product is loading, or when it could not be loaded. */
  product: Product | undefined;
}

/** One row of the cart, with − and + buttons. */
export function CartLine({ item, product }: CartLineProps) {
  const dispatch = useAppDispatch();
  const productName = product?.title ?? `Product ${item.productId}`;

  return (
    <li className={styles.line}>
      <div className={styles.name}>
        <strong>{productName}</strong>
        <span className={styles.price}>{product ? `$${product.price} each` : "Price not loaded yet"}</span>
      </div>

      <div className={styles.quantity}>
        <Button
          variant="secondary"
          aria-label={`One less ${productName}`}
          onClick={() => dispatch(productQuantityDecreased(item.productId))}
        >
          −
        </Button>
        <span>{item.quantity}</span>
        <Button
          variant="secondary"
          aria-label={`One more ${productName}`}
          disabled={!product || item.quantity >= product.stock}
          onClick={() => product && dispatch(productAddedToCart({ productId: item.productId, stock: product.stock }))}
        >
          +
        </Button>
      </div>

      <Button
        variant="secondary"
        aria-label={`Remove ${productName}`}
        onClick={() => dispatch(productRemovedFromCart(item.productId))}
      >
        Remove
      </Button>
    </li>
  );
}
