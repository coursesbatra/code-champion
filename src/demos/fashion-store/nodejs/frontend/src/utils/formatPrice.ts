const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** 1299 → "₹1,299" */
export function formatPrice(amount: number): string {
  return rupees.format(amount);
}
