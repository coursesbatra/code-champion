import { useParams, useSearchParams } from "react-router-dom";
import { useCatalog } from "../../catalog/useCatalog";
import { Alert } from "../../components/Alert/Alert";
import { FiltersPanel, type FilterValues } from "../../components/FiltersPanel/FiltersPanel";
import { Pagination } from "../../components/Pagination/Pagination";
import { ProductGrid } from "../../components/ProductGrid/ProductGrid";
import { StatusMessage } from "../../components/StatusMessage/StatusMessage";
import { useApi } from "../../hooks/useApi";
import type { ProductPage } from "../../types/catalog";
import { findPriceRange } from "../../utils/priceRanges";
import { NotFoundPage } from "../NotFoundPage/NotFoundPage";
import styles from "./ShopPage.module.css";

const SORTS = [
  { id: "popular", label: "Popularity" },
  { id: "rating", label: "Customer rating" },
  { id: "newest", label: "Newest arrivals" },
  { id: "discount", label: "Better discount" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

/**
 * The product list. Every filter lives in the URL (?brand=Zentra,Lumora&minRating=4&sort=rating&page=2),
 * so Back/Forward work, a refresh keeps the filters, and a link can be shared.
 */
export function ShopPage() {
  const { category: categoryId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { findCategory } = useCatalog();
  const category = findCategory(categoryId);

  const filters: FilterValues = {
    subCategory: searchParams.get("subCategory") ?? "",
    brand: searchParams.get("brand") ?? "",
    minRating: searchParams.get("minRating") ?? "",
    price: searchParams.get("price") ?? "",
    fastDelivery: searchParams.get("fastDelivery") ?? "",
  };
  const search = searchParams.get("search") ?? "";
  const sort = searchParams.get("sort") ?? "popular";
  const page = Number(searchParams.get("page") ?? "1");

  // Page URL → API URL. Brand, rating and fast delivery go to the API exactly as they are in the URL.
  const apiQuery = new URLSearchParams({ sort, page: String(page), limit: "12" });
  if (category) apiQuery.set("category", category.id);
  if (category && filters.subCategory) apiQuery.set("subCategory", filters.subCategory);
  for (const key of ["brand", "minRating", "fastDelivery"] as const) {
    if (filters[key]) apiQuery.set(key, filters[key]);
  }
  if (search) apiQuery.set("search", search);
  const range = findPriceRange(filters.price);
  if (range) {
    apiQuery.set("minPrice", String(range.min));
    if (range.max !== undefined) apiQuery.set("maxPrice", String(range.max));
  }

  const { data, loading, error } = useApi<ProductPage>(`/products?${apiQuery}`);

  if (categoryId && !category) return <NotFoundPage />;

  function update(key: string, value: string) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    });
  }

  const title = search ? `Results for "${search}"` : category ? category.name : "All products";

  return (
    <div className={styles.layout}>
      <FiltersPanel
        // A new category has other brands: a fresh panel drops the old brand list.
        key={category?.id ?? "all"}
        category={category}
        values={filters}
        onChange={update}
        onClear={() => setSearchParams(search ? { search } : {})}
      />

      <section>
        <div className={styles.toolbar}>
          <h1>
            {title} {data && <span className={styles.count}>· {data.total} results</span>}
          </h1>
          <label className={styles.sort}>
            Sort by
            <select value={sort} onChange={(event) => update("sort", event.target.value)}>
              {SORTS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <Alert>{error}</Alert>}
        {loading && <StatusMessage>Loading products…</StatusMessage>}
        {data && data.items.length === 0 && <StatusMessage>No products match these filters. Try clearing some.</StatusMessage>}
        {data && data.items.length > 0 && (
          <>
            <ProductGrid products={data.items} />
            <Pagination page={data.page} totalPages={data.totalPages} onChange={(next) => update("page", String(next))} />
          </>
        )}
      </section>
    </div>
  );
}
