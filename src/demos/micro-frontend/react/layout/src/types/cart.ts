export interface CartItem {
  id: string;
  name: string;
  price: number;
  emoji: string;
  quantity: number;
}

/** What the cart needs to know about a product. The quantity is added by useCart. */
export type CartProduct = Omit<CartItem, "quantity">;
