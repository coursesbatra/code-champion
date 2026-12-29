// The remotes are loaded at runtime, so TypeScript cannot see their code.
// This file is the contract: the props each team promised to accept.
declare module "products/ProductList" {
  import type { ComponentType } from "react";

  interface Product {
    id: string;
    name: string;
    category: string;
    price: number;
    emoji: string;
  }

  const ProductList: ComponentType<{ onAddToCart: (product: Product) => void }>;
  export default ProductList;
}

declare module "cart/Cart" {
  import type { ComponentType } from "react";

  interface CartItem {
    id: string;
    name: string;
    price: number;
    emoji: string;
    quantity: number;
  }

  const Cart: ComponentType<{
    items: CartItem[];
    onChangeQuantity: (id: string, quantity: number) => void;
    onRemove: (id: string) => void;
  }>;
  export default Cart;
}
