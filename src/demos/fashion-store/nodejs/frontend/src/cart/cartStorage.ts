import type { CartItem } from "../types/cart";

const STORAGE_KEY = "threadline-bag";

/** The bag survives a refresh: it lives in localStorage until the order is placed. */
export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
