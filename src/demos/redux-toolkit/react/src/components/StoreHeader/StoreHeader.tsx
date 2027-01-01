import { selectCartPieceCount } from "../../store/cartSlice";
import { useAppSelector } from "../../store/hooks";
import { Button } from "../Button/Button";
import styles from "./StoreHeader.module.css";

interface StoreHeaderProps {
  isCartOpen: boolean;
  onToggleCart: () => void;
}

/** Reads the cart count straight from Redux. No parent has to pass it down. */
export function StoreHeader({ isCartOpen, onToggleCart }: StoreHeaderProps) {
  const cartPieceCount = useAppSelector(selectCartPieceCount);

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Cart Store</h1>
      <Button onClick={onToggleCart}>{isCartOpen ? "← Back to products" : `🛒 Cart (${cartPieceCount})`}</Button>
    </header>
  );
}
