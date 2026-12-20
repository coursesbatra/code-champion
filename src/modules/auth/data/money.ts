/** 4.99 + "USD" → "$4.99". Falls back to "USD 4.99" if the sheet has an unknown currency code. */
export function formatMoney(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}
