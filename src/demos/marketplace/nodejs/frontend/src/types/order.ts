export interface Customer {
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
}

export interface OrderItem {
  product: string;
  slug: string;
  name: string;
  brand: string;
  colourHex: string;
  subCategory: string;
  variantType: string;
  variant: string;
  quantity: number;
  price: number;
  mrp: number;
}

export interface Order {
  id: string;
  customer: Customer;
  items: OrderItem[];
  mrpTotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: "cod";
  status: "placed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
}

/** What the browser sends: only ids, variants and quantities. The server looks up the prices. */
export interface PlaceOrderInput {
  customer: Customer;
  items: { productId: string; variant: string; quantity: number }[];
}
