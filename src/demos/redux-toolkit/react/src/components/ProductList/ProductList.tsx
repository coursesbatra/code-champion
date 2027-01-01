import { useQuery, useQueryClient } from "@tanstack/react-query";
import { productPageQueryOptions } from "../../queries/productQueries";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { pageChanged, selectProductFilters } from "../../store/productFiltersSlice";
import { ErrorMessage } from "../ErrorMessage/ErrorMessage";
import { Pagination } from "../Pagination/Pagination";
import { ProductCard } from "../ProductCard/ProductCard";
import styles from "./ProductList.module.css";

/**
 * Where the two libraries meet: Redux says what to show (page, search), and TanStack Query gets it.
 * When a filter changes in Redux, the query key changes, and the right data is loaded.
 */
export function ProductList() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { page, searchText } = useAppSelector(selectProductFilters);
  const {
    data: productPage,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery(productPageQueryOptions(page, searchText));

  const hasNextPage = productPage !== undefined && page < productPage.totalPages;

  /** Loads the next page into the cache before the user clicks. */
  function prefetchNextPage() {
    if (hasNextPage) queryClient.prefetchQuery(productPageQueryOptions(page + 1, searchText));
  }

  return (
    <section aria-label="Products">
      {isPending && <p role="status">Loading products…</p>}
      {isError && <ErrorMessage message={error.message} onRetry={() => refetch()} />}

      {productPage && (
        <>
          <p className={styles.count} role="status">
            {isFetching ? "Loading…" : `${productPage.totalItems} products`}
          </p>

          {productPage.data.length === 0 && <p>No products found. Try another word.</p>}

          <ul className={styles.grid}>
            {productPage.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ul>

          {productPage.totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={productPage.totalPages}
              hasNextPage={hasNextPage}
              onPageChange={(newPage) => dispatch(pageChanged(newPage))}
              onNextPageHover={prefetchNextPage}
            />
          )}
        </>
      )}
    </section>
  );
}
