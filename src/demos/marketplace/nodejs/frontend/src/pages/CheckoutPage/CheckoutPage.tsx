import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useCart } from "../../cart/useCart";
import { Alert } from "../../components/Alert/Alert";
import { Button } from "../../components/Button/Button";
import { OrderSummary } from "../../components/OrderSummary/OrderSummary";
import { TextField } from "../../components/TextField/TextField";
import { orderApi } from "../../services/orderApi";
import type { Customer } from "../../types/order";
import styles from "./CheckoutPage.module.css";

const EMPTY: Customer = { name: "", phone: "", address: "", city: "", pincode: "" };

/** Same rules and messages as the Order model on the server, so the user sees problems before sending. */
function validate(customer: Customer): string {
  if (!customer.name.trim()) return "Name is required.";
  if (!/^[6-9]\d{9}$/.test(customer.phone.trim())) return "Phone must be a 10-digit Indian mobile number.";
  if (!customer.address.trim()) return "Address is required.";
  if (!customer.city.trim()) return "City is required.";
  if (!/^\d{6}$/.test(customer.pincode.trim())) return "Pincode must be 6 digits.";
  return "";
}

/** Delivery address + summary. Sends only ids, variants and quantities: the server decides the prices. */
export function CheckoutPage() {
  const { items, totals, clear } = useCart();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer>(EMPTY);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  function update(field: keyof Customer, value: string) {
    setCustomer((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validate(customer);
    if (problem) {
      setError(problem);
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const order = await orderApi.place({
        customer,
        items: items.map(({ productId, variant, quantity }) => ({ productId, variant, quantity })),
      });
      navigate(`/orders/${order.id}`, { replace: true, state: { justPlaced: true } });
      clear(); // only after the server said 201: a failed order keeps the cart
    } catch (err) {
      // e.g. 409 "Only 1 left of Zentra X5 5G in storage 8 GB / 256 GB."
      setError(err instanceof Error ? err.message : "Could not place the order.");
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.layout} onSubmit={handleSubmit} noValidate>
      <section className={styles.card}>
        <h1>Delivery address</h1>
        <TextField label="Full name" name="name" value={customer.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" />
        <TextField label="Mobile number" name="phone" value={customer.phone} onChange={(e) => update("phone", e.target.value)} inputMode="numeric" maxLength={10} autoComplete="tel-national" />
        <TextField label="Address (house no., street, area)" name="address" value={customer.address} onChange={(e) => update("address", e.target.value)} autoComplete="street-address" />
        <div className={styles.row}>
          <TextField label="City" name="city" value={customer.city} onChange={(e) => update("city", e.target.value)} autoComplete="address-level2" />
          <TextField label="Pincode" name="pincode" value={customer.pincode} onChange={(e) => update("pincode", e.target.value)} inputMode="numeric" maxLength={6} autoComplete="postal-code" />
        </div>
        <p className={styles.payment}>💵 Payment: cash on delivery</p>
        {error && <Alert>{error}</Alert>}
      </section>

      <OrderSummary mrpTotal={totals.mrpTotal} discount={totals.discount} deliveryFee={totals.deliveryFee} total={totals.total}>
        <Button type="submit" className={styles.submit} disabled={submitting}>
          {submitting ? "Placing order…" : "Confirm order"}
        </Button>
      </OrderSummary>
    </form>
  );
}
