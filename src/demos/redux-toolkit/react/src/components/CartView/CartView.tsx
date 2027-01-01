import { useQueries } from "@tanstack/react-query";
import { productByIdQueryOptions } from "../../queries/productQueries";
import { cartCleared, selectCartItems } from "../../store/cartSlice";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { Button } from "../Button/Button";
import { CartLine } from "../CartLine/CartLine";
import { ErrorMessage } from "../ErrorMessage/ErrorMessage";
import styles from "./CartView.module.css";

/** Redux knows which products and how many. TanStack Query knows their titles and prices. */
export function CartView() {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);

  // One query for each product in the cart. The results are in the same order as cartItems.
  const productQueries = useQueries({
    queries: cartItems.map((item) => productByIdQueryOptions(item.productId)),
  });

  if (cartItems.length === 0) return <p>Your cart is empty. Add a product first.</p>;

  const failedQueries = productQueries.filter((query) => query.isError);
  const areAllPricesKnown = productQueries.every((query) => query.data !== undefined);
  const totalPrice = cartItems.reduce(
    (total, item, index) => total + item.quantity * (productQueries[index].data?.price ?? 0),
    0,
  );

  return (
    <section aria-label="Cart">
      {failedQueries.length > 0 && (
        <ErrorMessage
          message={failedQueries[0].error?.message ?? "Some products could not be loaded."}
          onRetry={() => failedQueries.forEach((query) => query.refetch())}
        />
      )}

      <ul className={styles.lines}>
        {cartItems.map((item, index) => (
          <CartLine key={item.productId} item={item} product={productQueries[index].data} />
        ))}
      </ul>

      <div className={styles.footer}>
        <strong>Total: {areAllPricesKnown ? `$${totalPrice}` : "…"}</strong>
        <Button variant="secondary" onClick={() => dispatch(cartCleared())}>
          Empty cart
        </Button>
      </div>
    </section>
  );
}
