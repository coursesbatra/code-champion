import type { CartItem } from "../../types/cart";
import { formatPrice } from "../../utils/formatPrice";
import styles from "./CartItemRow.module.css";

interface CartItemRowProps {
  item: CartItem;
  onChangeQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export function CartItemRow({ item, onChangeQuantity, onRemove }: CartItemRowProps) {
  return (
    <li className={styles.row}>
      <span className={styles.picture} aria-hidden="true">
        {item.emoji}
      </span>
      <div className={styles.info}>
        <p className={styles.name}>{item.name}</p>
        <p className={styles.price}>{formatPrice(item.price)} each</p>
      </div>
      <div className={styles.quantity}>
        <button
          type="button"
          aria-label={`Decrease quantity of ${item.name}`}
          disabled={item.quantity === 1}
          onClick={() => onChangeQuantity(item.id, item.quantity - 1)}
        >
          −
        </button>
        <span>{item.quantity}</span>
        <button
          type="button"
          aria-label={`Increase quantity of ${item.name}`}
          onClick={() => onChangeQuantity(item.id, item.quantity + 1)}
        >
          +
        </button>
      </div>
      <strong className={styles.total}>{formatPrice(item.price * item.quantity)}</strong>
      <button
        type="button"
        className={styles.remove}
        aria-label={`Remove ${item.name}`}
        onClick={() => onRemove(item.id)}
      >
        Remove
      </button>
    </li>
  );
}
