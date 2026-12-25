import type { Catalog } from "../types/catalog";
import type { CartItem, CartTotals } from "../types/cart";

/** Same rules as calculateTotals() on the server. The server's numbers are the ones that count. */
export function cartTotals(items: CartItem[], delivery: Catalog["delivery"]): CartTotals {
  const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = items.length === 0 || itemsTotal >= delivery.freeFrom ? 0 : delivery.fee;
  return { mrpTotal, discount: mrpTotal - itemsTotal, itemsTotal, deliveryFee, total: itemsTotal + deliveryFee };
}
