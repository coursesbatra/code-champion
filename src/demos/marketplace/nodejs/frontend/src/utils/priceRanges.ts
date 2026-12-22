/** A marketplace sells ₹349 tees and ₹74,990 laptops, so the ranges are wide. */
export const PRICE_RANGES = [
  { id: "0-999", label: "Under ₹1,000", min: 0, max: 999 },
  { id: "1000-4999", label: "₹1,000 – ₹4,999", min: 1000, max: 4999 },
  { id: "5000-19999", label: "₹5,000 – ₹19,999", min: 5000, max: 19999 },
  { id: "20000-49999", label: "₹20,000 – ₹49,999", min: 20000, max: 49999 },
  { id: "50000-", label: "₹50,000 and above", min: 50000, max: undefined },
] as const;

export function findPriceRange(id: string | null) {
  return PRICE_RANGES.find((range) => range.id === id);
}
