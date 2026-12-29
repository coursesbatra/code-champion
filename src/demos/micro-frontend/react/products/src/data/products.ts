import type { Product } from "../types/product";

/** Sample data. In a real app the products team would load this from their own API. */
export const products: Product[] = [
  { id: "p1", name: "Wireless Headphones", category: "Electronics", price: 2499, emoji: "🎧" },
  { id: "p2", name: "Smart Watch", category: "Electronics", price: 3999, emoji: "⌚" },
  { id: "p3", name: "Running Shoes", category: "Fashion", price: 1899, emoji: "👟" },
  { id: "p4", name: "Backpack", category: "Fashion", price: 1299, emoji: "🎒" },
  { id: "p5", name: "Coffee Mug", category: "Home", price: 349, emoji: "☕" },
  { id: "p6", name: "Desk Plant", category: "Home", price: 499, emoji: "🪴" },
];
