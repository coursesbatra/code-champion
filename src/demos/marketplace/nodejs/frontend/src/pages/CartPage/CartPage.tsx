import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../cart/useCart";
import { useCatalog } from "../../catalog/useCatalog";
import { Button } from "../../components/Button/Button";
import { OrderSummary } from "../../components/OrderSummary/OrderSummary";
import { PriceTag } from "../../components/PriceTag/PriceTag";
import { ProductImage } from "../../components/ProductImage/ProductImage";
import { QuantityStepper } from "../../components/QuantityStepper/QuantityStepper";
import { StatusMessage } from "../../components/StatusMessage/StatusMessage";
import styles from "./CartPage.module.css";

/** The cart: change quantities, remove items, see the price breakdown, then go to checkout. */
export function CartPage() {
  const { items, totals, setQuantity, removeItem } = useCart();
  const { catalog } = useCatalog();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <StatusMessage>
        <p>Your cart is empty. There is a lot waiting for you!</p>
        <Link to="/">Start shopping</Link>
      </StatusMessage>
    );
  }

  return (
    <div className={styles.layout}>
      <section>
        <h1 className={styles.title}>My cart · {items.length} {items.length === 1 ? "item" : "items"}</h1>
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={`${item.productId}-${item.variant}`} className={styles.item}>
              <ProductImage size="sm" subCategory={item.subCategory} colourHex={item.colourHex} alt={item.name} />
              <div className={styles.details}>
                <Link to={`/product/${item.slug}`} className={styles.brand}>
                  {item.brand}
                </Link>
                <p className={styles.name}>{item.name}</p>
                <p className={styles.variant}>
                  {item.variantType}: {item.variant}
                </p>
                <PriceTag price={item.price} mrp={item.mrp} />
              </div>
              <div className={styles.controls}>
                <QuantityStepper
                  value={item.quantity}
                  max={item.maxQuantity}
                  onChange={(quantity) => setQuantity(item.productId, item.variant, quantity)}
                />
                <button type="button" className={styles.remove} onClick={() => removeItem(item.productId, item.variant)}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <OrderSummary
        mrpTotal={totals.mrpTotal}
        discount={totals.discount}
        deliveryFee={totals.deliveryFee}
        total={totals.total}
        amountToFreeDelivery={totals.deliveryFee > 0 ? catalog.delivery.freeFrom - totals.itemsTotal : 0}
      >
        <Button className={styles.checkout} onClick={() => navigate("/checkout")}>
          Place order
        </Button>
      </OrderSummary>
    </div>
  );
}
