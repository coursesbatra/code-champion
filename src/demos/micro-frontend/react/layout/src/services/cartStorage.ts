import type { CartItem } from "../types/cart";

const STORAGE_KEY = "micro-frontend-cart";

/** Reads the saved cart. Broken data gives an empty cart instead of a crash. */
export function loadCart(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? (saved as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
