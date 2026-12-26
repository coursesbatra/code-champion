import type { Order, PlaceOrderInput } from "../types/order";
import { request } from "./apiClient";

/** The only write call in the store. Reads (products, catalog, orders) go through useApi. */
export const orderApi = {
  place: (input: PlaceOrderInput) => request<Order>("/orders", { method: "POST", body: JSON.stringify(input) }),
};
