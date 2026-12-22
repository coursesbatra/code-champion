import { Link } from "react-router-dom";
import { useCatalog } from "../../catalog/useCatalog";
import { Alert } from "../../components/Alert/Alert";
import { ProductGrid } from "../../components/ProductGrid/ProductGrid";
import { StatusMessage } from "../../components/StatusMessage/StatusMessage";
import { useApi } from "../../hooks/useApi";
import type { ProductPage } from "../../types/catalog";
import { formatPrice } from "../../utils/formatPrice";
import styles from "./HomePage.module.css";

const CATEGORY_ICONS: Record<string, string> = { men: "🧔", women: "👩", kids: "🧒" };

/** Hero, the three categories with quick links, and the biggest discounts right now. */
export function HomePage() {
  const { catalog } = useCatalog();
  const deals = useApi<ProductPage>("/products?sort=discount&limit=4");

  return (
    <>
      <section className={styles.hero}>
        <h1>Fresh styles for everyone</h1>
        <p>
          Shop men, women and kids. Free delivery on orders from {formatPrice(catalog.delivery.freeFrom)}.
        </p>
      </section>

      <section className={styles.categories} aria-label="Shop by category">
        {catalog.categories.map((category) => (
          <div key={category.id} className={styles.category}>
            <Link to={`/shop/${category.id}`} className={styles.categoryTitle}>
              <span aria-hidden="true">{CATEGORY_ICONS[category.id]}</span> {category.name}
            </Link>
            <div className={styles.chips}>
              {category.subCategories.map((sub) => (
                <Link key={sub.id} to={`/shop/${category.id}?subCategory=${sub.id}`} className={styles.chip}>
                  {sub.name}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <h2 className={styles.heading}>Biggest discounts</h2>
      {deals.error && <Alert>{deals.error}</Alert>}
      {deals.loading ? <StatusMessage>Loading deals…</StatusMessage> : deals.data && <ProductGrid products={deals.data.items} />}
    </>
  );
}
