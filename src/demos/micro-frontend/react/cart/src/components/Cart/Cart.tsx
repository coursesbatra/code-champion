import type { CartItem } from "../../types/cart";
import { formatPrice } from "../../utils/formatPrice";
import { CartItemRow } from "../CartItemRow/CartItemRow";
import styles from "./Cart.module.css";

interface CartProps {
  items: CartItem[];
  onChangeQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

/** Exposed to other apps as "cart/Cart". It shows the items it is given and reports every click. */
export default function Cart({ items, onChangeQuantity, onRemove }: CartProps) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section className={styles.cart}>
      <h1 className={styles.title}>Your cart</h1>
      {items.length === 0 ? (
        <p>Your cart is empty. Add a product first.</p>
      ) : (
        <>
          <ul className={styles.list}>
            {items.map((item) => (
              <CartItemRow key={item.id} item={item} onChangeQuantity={onChangeQuantity} onRemove={onRemove} />
            ))}
          </ul>
          <p className={styles.total}>Total: {formatPrice(total)}</p>
        </>
      )}
    </section>
  );
}
