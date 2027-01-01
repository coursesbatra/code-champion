import type { CartItem } from "./cartSlice";

const STORAGE_KEY = "cart-store-items";

function isCartItem(value: unknown): value is CartItem {
  const item = value as CartItem | null;
  return Number.isInteger(item?.productId) && Number.isInteger(item?.quantity) && item!.quantity > 0;
}

/** Reads the saved cart. Missing or broken data gives an empty cart instead of a crash. */
export function loadCartItemsFromStorage(): CartItem[] {
  try {
    const savedItems: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(savedItems) ? savedItems.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

/** Saves the cart, so it is still there after a refresh. */
export function saveCartItemsToStorage(items: CartItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage is full or blocked: the cart still works until the page is closed.
  }
}
