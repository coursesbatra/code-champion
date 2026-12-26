import { useState, type FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../../cart/useCart";
import { useCatalog } from "../../catalog/useCatalog";
import styles from "./Header.module.css";

/** Logo, Men / Women / Kids, search, and the bag with its item count. */
export function Header() {
  const { catalog } = useCatalog();
  const { count } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = search.trim();
    if (text) navigate(`/shop?search=${encodeURIComponent(text)}`);
  }

  const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        {catalog.store.name}
      </Link>
      <nav className={styles.nav} aria-label="Categories">
        {catalog.categories.map((category) => (
          <NavLink key={category.id} to={`/shop/${category.id}`} className={linkClass}>
            {category.name}
          </NavLink>
        ))}
      </nav>
      <form className={styles.search} role="search" onSubmit={handleSearch}>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search for products and brands"
          aria-label="Search"
          maxLength={50}
        />
      </form>
      <Link to="/bag" className={styles.bag} aria-label={`Bag, ${count} items`}>
        🛍️ Bag
        {count > 0 && <span className={styles.badge}>{count}</span>}
      </Link>
    </header>
  );
}
