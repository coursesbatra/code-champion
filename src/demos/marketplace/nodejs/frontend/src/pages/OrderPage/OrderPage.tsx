import { Link, useLocation, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert/Alert";
import { OrderSummary } from "../../components/OrderSummary/OrderSummary";
import { ProductImage } from "../../components/ProductImage/ProductImage";
import { StatusMessage } from "../../components/StatusMessage/StatusMessage";
import { useApi } from "../../hooks/useApi";
import type { Order } from "../../types/order";
import { formatPrice } from "../../utils/formatPrice";
import styles from "./OrderPage.module.css";

/** The confirmation page. It reloads the order from the server, so a refresh still works. */
export function OrderPage() {
  const { id = "" } = useParams();
  const location = useLocation();
  const justPlaced = (location.state as { justPlaced?: boolean } | null)?.justPlaced === true;
  const { data: order, loading, error } = useApi<Order>(`/orders/${encodeURIComponent(id)}`);

  if (loading) return <StatusMessage>Loading your order…</StatusMessage>;
  if (error || !order) {
    return (
      <StatusMessage>
        <Alert>{error || "Order not found."}</Alert>
        <Link to="/">Back to the shop</Link>
      </StatusMessage>
    );
  }

  const placedOn = new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

  return (
    <div className={styles.layout}>
      <section className={styles.card}>
        {justPlaced && <p className={styles.success}>✅ Order placed! Thank you for shopping with us.</p>}
        <h1>Order #{order.id.slice(-8).toUpperCase()}</h1>
        <p className={styles.meta}>
          Placed on {placedOn} · Status: <strong>{order.status}</strong> · Cash on delivery
        </p>

        <ul className={styles.items}>
          {order.items.map((item) => (
            <li key={`${item.product}-${item.variant}`}>
              <ProductImage size="sm" subCategory={item.subCategory} colourHex={item.colourHex} alt={item.name} />
              <div>
                <Link to={`/product/${item.slug}`} className={styles.brand}>
                  {item.brand}
                </Link>
                <p>{item.name}</p>
                <p className={styles.muted}>
                  {item.variantType} {item.variant} · Qty {item.quantity} · {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <h2>Delivering to</h2>
        <address className={styles.address}>
          <strong>{order.customer.name}</strong>
          <br />
          {order.customer.address}, {order.customer.city} – {order.customer.pincode}
          <br />
          📞 {order.customer.phone}
        </address>
      </section>

      <OrderSummary mrpTotal={order.mrpTotal} discount={order.discount} deliveryFee={order.deliveryFee} total={order.total}>
        <Link to="/" className={styles.continue}>
          Continue shopping
        </Link>
      </OrderSummary>
    </div>
  );
}
