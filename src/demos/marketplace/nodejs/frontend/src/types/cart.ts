/** One line in the cart. Product details are copied in, so the cart shows without asking the server. */
export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  colourHex: string;
  subCategory: string;
  variantType: string; // "Size", "Storage", "Colour"...
  variant: string; // "M", "256 GB", "Black"...
  price: number;
  mrp: number;
  quantity: number;
  /** The most the customer may pick: the variant's stock, capped by the store's per-item limit. */
  maxQuantity: number;
}

export interface CartTotals {
  mrpTotal: number;
  discount: number;
  itemsTotal: number;
  deliveryFee: number;
  total: number;
}
