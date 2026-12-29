import { NavLink } from "react-router-dom";
import styles from "./Header.module.css";

function linkClass({ isActive }: { isActive: boolean }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

export function Header({ cartCount }: { cartCount: number }) {
  return (
    <header className={styles.header}>
      <strong className={styles.brand}>🧩 Micro Shop</strong>
      <nav className={styles.nav}>
        <NavLink to="/" end className={linkClass}>
          Products
        </NavLink>
        <NavLink to="/cart" className={linkClass}>
          Cart ({cartCount})
        </NavLink>
      </nav>
    </header>
  );
}
