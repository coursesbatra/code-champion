import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { fetchProductById, fetchProductPage } from "../services/productApi";

/** One page of products. The page and search text come from Redux and are part of the key. */
export function productPageQueryOptions(page: number, searchText: string) {
  return queryOptions({
    queryKey: ["products", "page", { page, searchText }],
    queryFn: ({ signal }) => fetchProductPage(page, searchText, signal),
    placeholderData: keepPreviousData, // keep showing the old page while the next one loads
  });
}

/** One product. The cart uses it to get the current title, price and stock. */
export function productByIdQueryOptions(productId: number) {
  return queryOptions({
    queryKey: ["products", "byId", productId],
    queryFn: ({ signal }) => fetchProductById(productId, signal),
  });
}
