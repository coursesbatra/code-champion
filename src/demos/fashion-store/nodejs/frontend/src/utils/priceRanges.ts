/** The price filter's choices. The id goes in the URL (?price=500-999); min/max go to the API. */
export const PRICE_RANGES = [
  { id: "0-499", label: "Under ₹500", min: 0, max: 499 },
  { id: "500-999", label: "₹500 – ₹999", min: 500, max: 999 },
  { id: "1000-1999", label: "₹1,000 – ₹1,999", min: 1000, max: 1999 },
  { id: "2000-", label: "₹2,000 and above", min: 2000, max: undefined },
] as const;

export function findPriceRange(id: string | null) {
  return PRICE_RANGES.find((range) => range.id === id);
}
