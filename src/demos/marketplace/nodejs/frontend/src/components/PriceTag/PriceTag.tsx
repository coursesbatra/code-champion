import { formatPrice } from "../../utils/formatPrice";
import styles from "./PriceTag.module.css";

interface PriceTagProps {
  price: number;
  mrp: number;
  large?: boolean;
}

/** "₹499  ₹999  (50% OFF)": the selling price, the crossed-out MRP and the discount. */
export function PriceTag({ price, mrp, large = false }: PriceTagProps) {
  const discount = Math.round(((mrp - price) / mrp) * 100);
  return (
    <p className={large ? `${styles.tag} ${styles.large}` : styles.tag}>
      <span className={styles.price}>{formatPrice(price)}</span>
      {discount > 0 && (
        <>
          <s className={styles.mrp}>{formatPrice(mrp)}</s>
          <span className={styles.off}>({discount}% OFF)</span>
        </>
      )}
    </p>
  );
}
