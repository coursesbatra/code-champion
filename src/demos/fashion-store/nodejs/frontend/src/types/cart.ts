/** One line in the bag. Product details are copied in, so the bag shows without asking the server. */
export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  colourHex: string;
  subCategory: string;
  size: string;
  price: number;
  mrp: number;
  quantity: number;
  /** The most the customer may pick: the size's stock, capped by the store's per-item limit. */
  maxQuantity: number;
}

export interface CartTotals {
  mrpTotal: number;
  discount: number;
  itemsTotal: number;
  deliveryFee: number;
  total: number;
}
