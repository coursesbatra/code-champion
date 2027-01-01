import type { Product, ProductPage } from "../types/product";

const API_URL = import.meta.env.VITE_API_URL ?? "https://api.freeapi.app/api/v1";
const PRODUCTS_PER_PAGE = 12;

/** An error that remembers the HTTP status code, e.g. 404. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/**
 * Sends one GET request to FreeAPI and returns the useful part of the answer.
 * FreeAPI wraps every answer: { statusCode, data, message, success }. We only return `data`.
 * `signal` lets TanStack Query cancel the request when nobody needs it any more.
 */
async function fetchFromFreeApi<T>(path: string, signal: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { signal });
  } catch (error) {
    if (signal.aborted) throw error; // cancelled on purpose, not a real problem
    throw new Error("Cannot reach FreeAPI. Check your internet connection, or try again later.");
  }

  const body = await response.json().catch(() => null);

  // fetch does not throw for 404 or 500, so we do it ourselves.
  if (!response.ok || !body) {
    throw new ApiError(response.status, body?.message ?? `Request failed with status ${response.status}.`);
  }
  return body.data as T;
}

/** Gets one page of products. An empty searchText returns all products. */
export function fetchProductPage(page: number, searchText: string, signal: AbortSignal): Promise<ProductPage> {
  const params = new URLSearchParams({ page: String(page), limit: String(PRODUCTS_PER_PAGE) });
  if (searchText) params.set("query", searchText);
  return fetchFromFreeApi<ProductPage>(`/public/randomproducts?${params}`, signal);
}

/** Gets one product by its id. */
export function fetchProductById(productId: number, signal: AbortSignal): Promise<Product> {
  return fetchFromFreeApi<Product>(`/public/randomproducts/${productId}`, signal);
}
