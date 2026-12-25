import type { ReactNode } from "react";
import { formatPrice } from "../../utils/formatPrice";
import styles from "./OrderSummary.module.css";

interface OrderSummaryProps {
  mrpTotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  /** Rupees still needed for free delivery; shown as a hint when above 0. */
  amountToFreeDelivery?: number;
  children?: ReactNode;
}

/** The price breakdown used on the cart, checkout and order pages. */
export function OrderSummary({ mrpTotal, discount, deliveryFee, total, amountToFreeDelivery = 0, children }: OrderSummaryProps) {
  return (
    <section className={styles.summary} aria-label="Price details">
      <h2>Price details</h2>
      <dl>
        <div>
          <dt>Total MRP</dt>
          <dd>{formatPrice(mrpTotal)}</dd>
        </div>
        <div>
          <dt>Discount on MRP</dt>
          <dd className={styles.saving}>−{formatPrice(discount)}</dd>
        </div>
        <div>
          <dt>Delivery fee</dt>
          <dd className={deliveryFee === 0 ? styles.saving : undefined}>{deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}</dd>
        </div>
        <div className={styles.total}>
          <dt>Total amount</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      {amountToFreeDelivery > 0 && (
        <p className={styles.hint}>Add {formatPrice(amountToFreeDelivery)} more for FREE delivery.</p>
      )}
      {children}
    </section>
  );
}
